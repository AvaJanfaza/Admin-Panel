import ApiFeatures, { catchAsync, HandleERROR } from "vanta-api";
import Order from "./orderMd.js";
import DiscountCode from "../DiscountCode/discountMd.js";
import Cart from "../Cart/cartMd.js";
import { updateCart } from "../Cart/cartCn.js";
import { validateCode } from "../DiscountCode/discountCn.js";
import { createPayment, verifyPayment, ZARINPAL } from "../../Services/ZarinpalService.js";
import Address from "../Address/addressMd.js";
import ProductVariant from "../ProductVariant/productVariantMd.js";
import Product from "../Product/productMd.js";
import User from "../User/userMd.js";
export const getAll = catchAsync(async (req, res, next) => {
    const condition = req.role == 'user' ? { userId: req.userId } : {}
    const features = new ApiFeatures(Order, req.query, req.role)
        .addManualFilters(condition)
        .filter()
        .sort()
        .limitFields()
        .paginate()
        .populate([{ path: 'userId', select: 'phoneNumber fullname' },
        { path: 'discountCodeId', select: 'type value code' }])
    const result = await features.execute()
    return res.status(200).json(result)
})
export const getOne = catchAsync(async (req, res, next) => {
    const condition = req.role == 'user' ? { _id: req.params.id, userId: req.userId } : { _id: req.params.id }
    const features = new ApiFeatures(Order, req.query, req.role)
        .addManualFilters(condition)
        .filter()
        .sort()
        .limitFields()
        .paginate()
        .populate([{ path: 'userId', select: 'phoneNumber fullname' },
        { path: 'discountCodeId', select: 'type value code' }])
    const result = await features.execute()
    return res.status(200).json(result)
})
export const update = catchAsync(async (req, res, next) => {
    const { userId = null, authority = null, ...otherData } = req.body
    const order = await Order.findByIdAndUpdate(req.params.id, otherData,
        { new: true, runValidators: true })
    return res.status(200).json({
        success: true,
        message: 'Order Updated Successfully', data: order
    })
})
export const payment = catchAsync(async (req, res, next) => {
    const { code = null, addressId = null } = req.body
    if (!addressId) {
        return next(new HandleERROR('address is required', 400))
    }
    const address = await Address.findById(addressId)
    if (!address) {
        return next(new HandleERROR('Address not found', 404))
    }

    const { userId } = req
    const checkCart = await updateCart(userId)
    if (!checkCart.success) {
        return res.status(400).json(checkCart)
    }
    const cart = await Cart.findOne({ userId })
        .populate([
            { path: 'items.productVariantId', select: 'price finalPrice discountPercent quantity', populate: { path: 'variantId' } },

        ])
    if (!cart || !cart.items || cart.items.length === 0) {
        return next(new HandleERROR('Cart is empty or not found', 400))
    }
    let discount = null
    if (code) {
        discount = await DiscountCode.findOne({ code })
        if (!discount) {
            return next(new HandleERROR('invalid code ', 400))
        }
        const resultCheckCode = validateCode(cart, userId, discount)
        if (!resultCheckCode.success) {
            return res.status(400).json(resultCheckCode)

        }
    }
    const freeShipping = discount ? discount?.freeShipping : false
    const discountCodeId=discount?discount._id:null
    const order = await Order.create({ items: cart.items,
         userId, address, freeShipping, discountCodeId })
    const bankReq = await createPayment(order.finalPriceAfterDiscount, 'Rashed')
    if (bankReq.data.code != 100) {
        await Order.findByIdAndDelete(order._id)
        return res.status(500).json({
            success: false,
            message: bankReq.data.message
        })
    }
    order.authority = bankReq.data.authority
    await order.save()

    return res.status(201).json({
        success: true,
        message: 'Go To Bank Gateway',
        data: { bankUrl: `${ZARINPAL.GATEWAY}${bankReq.data.authority}` }
    })
})

export const verifyRoute = catchAsync(async (req, res, next) => {
    const { authority } = req.body
    if (!authority) {
        return next(new HandleERROR('authority is required', 400))
    }
    const order = await Order.findOne({ authority })
    if (!order) {
        return next(new HandleERROR('Order not found', 404))
    }
    const userId = order.userId
    if (order.status !== 'pending') {
        return res.status(200).json({
            success: true,
            message: 'Payment has already been processed'
        })
    }
    const verify = await verifyPayment(order.finalPriceAfterDiscount, authority)
    if (verify.data?.code != 100 && verify.data?.code != 101) {
        order.status = 'failed'
        order.paymentPrice = 0
        await order.save()
        return res.status(400).json({
            success: false,
            message: 'payment Order Failed'
        })
    }
    if (verify.data?.code == 101 && order.status == 'success') {
        return res.status(200).json({
            success: true,
            message: 'payment has been checked successfully'
        })
    }
    order.paymentPrice = order.finalPriceAfterDiscount
    order.refId = verify.data?.ref_id || order.refId
    await Cart.findOneAndUpdate({ userId }, { items: [], totalPrice: 0, finalPrice: 0 })
    const stockIssueItems = []
    const items = []
    for (let item of order.items) {
        const productVariantId = item.productVariantId?._id || item.productVariantId
        const prv = await ProductVariant.findById(productVariantId)
        if (!prv) {
            stockIssueItems.push({
                productVariantId: item.productVariantId,
                cartQuantity: item.cartQuantity,
                sufficientQuantity: 0
            })
            continue
        }
        if (item.cartQuantity <= prv.quantity) {
            prv.quantity -= item.cartQuantity
        } else {
            stockIssueItems.push({ productVariantId: item.productVariantId, 
                cartQuantity: item.cartQuantity, sufficientQuantity: prv.quantity })
            if (prv.quantity == 0) {
                continue
            }
            item.cartQuantity = prv.quantity
            prv.quantity -= item.cartQuantity

        }
        prv.boughtCount = (prv.boughtCount || 0) + item.cartQuantity
        await prv.save()
        if (item.productId) {
            await Product.findByIdAndUpdate(item.productId, { $inc: { boughtCount: item.cartQuantity } })
            await User.findByIdAndUpdate(userId, { $addToSet: { boughtProductIds: item.productId } })
        }
        items.push(item)
    }
    if(stockIssueItems.length>0){
        order.status='stockIssue'
    }else{
        order.status='success'
    }
    order.items=items
    order.stockIssueItems=stockIssueItems
    if (order?.discountCodeId) {
        const dis = await DiscountCode.findById(order?.discountCodeId)
        if (dis) {
            let exist = false
            dis.userIdUsed = (dis.userIdUsed || []).map(item => {
                if (item.userId.toString() == userId.toString()) {
                    item.count++
                    exist = true
                }
                return item
            })
            if (!exist) {
                dis.userIdUsed.push({ count: 1, userId })
            }
            await dis.save()
        }
    }
    const newOrder=await order.save()
    return res.status(201).json({
        success:true,
        message:'Order paid successfully',
        data:newOrder
    })
})

export const verifyPendingOrdersCron = async () => {
    const tenMinutesAgo = new Date(Date.now() - 20 * 60 * 1000)
    const orders = await Order.find({
        status: 'pending',
        createdAt: { $lte: tenMinutesAgo },
        authority: { $nin: [null, ''] }
    })
    const result = {
        success: true,
        checkedCount: orders.length,
        paidCount: 0,
        failedCount: 0,
        stockIssueCount: 0,
        errors: []
    }

    for (const order of orders) {
        try {
            const userId = order.userId
            const verify = await verifyPayment(order.finalPriceAfterDiscount, order.authority)
            if (verify.data?.code != 100 && verify.data?.code != 101) {
                order.status = 'failed'
                order.paymentPrice = 0
                await order.save()
                result.failedCount++
                continue
            }

            order.paymentPrice = order.finalPriceAfterDiscount
            order.refId = verify.data?.ref_id || order.refId
            await Cart.findOneAndUpdate({ userId }, { items: [], totalPrice: 0, finalPrice: 0 })

            const stockIssueItems = []
            const items = []
            for (let item of order.items) {
                const productVariantId = item.productVariantId?._id || item.productVariantId
                const prv = await ProductVariant.findById(productVariantId)
                if (!prv) {
                    stockIssueItems.push({
                        productVariantId: item.productVariantId,
                        cartQuantity: item.cartQuantity,
                        sufficientQuantity: 0
                    })
                    continue
                }
                if (item.cartQuantity <= prv.quantity) {
                    prv.quantity -= item.cartQuantity
                } else {
                    stockIssueItems.push({
                        productVariantId: item.productVariantId,
                        cartQuantity: item.cartQuantity,
                        sufficientQuantity: prv.quantity
                    })
                    if (prv.quantity == 0) {
                        continue
                    }
                    item.cartQuantity = prv.quantity
                    prv.quantity -= item.cartQuantity
                }
                prv.boughtCount = (prv.boughtCount || 0) + item.cartQuantity
                await prv.save()
                if (item.productId) {
                    await Product.findByIdAndUpdate(item.productId, { $inc: { boughtCount: item.cartQuantity } })
                    await User.findByIdAndUpdate(userId, { $addToSet: { boughtProductIds: item.productId } })
                }
                items.push(item)
            }

            order.status = stockIssueItems.length > 0 ? 'stockIssue' : 'success'
            order.items = items
            order.stockIssueItems = stockIssueItems

            if (order?.discountCodeId) {
                const dis = await DiscountCode.findById(order?.discountCodeId)
                if (dis) {
                    let exist = false
                    dis.userIdUsed = (dis.userIdUsed || []).map(item => {
                        if (item.userId.toString() == userId.toString()) {
                            item.count++
                            exist = true
                        }
                        return item
                    })
                    if (!exist) {
                        dis.userIdUsed.push({ count: 1, userId })
                    }
                    await dis.save()
                }
            }

            await order.save()
            if (order.status == 'stockIssue') {
                result.stockIssueCount++
            } else {
                result.paidCount++
            }
        } catch (error) {
            result.success = false
            result.errors.push({
                orderId: order._id,
                message: error.message
            })
        }
    }

    return result
}
