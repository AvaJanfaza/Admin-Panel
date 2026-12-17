import { catchAsync, HandleERROR } from "vanta-api";
import Cart from "./cartMd.js";
import ProductVariant from "../ProductVariant/productVariantMd.js";
export const updateCart = async (userId) => {
    try {
        let change = false
        const cart = await Cart.findOne({ userId }).populate({ path: 'items.productVariantId' })
        if (!cart) return { success: false, message: 'Cart not found' }

        let totalPrice = cart.totalPrice
        let finalPrice = cart.finalPrice
        const items = (cart.items || []).filter(item => {
            if (!item.productVariantId || item.productVariantId.quantity == 0) {
                change = true
                return false
            }
            if (item.cartQuantity > item.productVariantId.quantity) {
                change = true
                item.cartQuantity = item.productVariantId.quantity
            }
            return true
        })
        const newTotalPrice = items.reduce((total, item) => item.productVariantId.price * item.cartQuantity + total, 0)
        const newFinalPrice = items.reduce((total, item) => item.productVariantId.finalPrice * item.cartQuantity + total, 0)
        if (totalPrice != newTotalPrice || finalPrice != newFinalPrice) {
            change = true
        }
        if (change) {
            cart.items = items
            cart.totalPrice = newTotalPrice
            cart.finalPrice = newFinalPrice
            const newCart = await cart.save()
            return {
                success: false,
                message: 'Cart has been updated'
            }
        }
        return {
            success: true,
            data: cart
        }

    } catch (error) {
        return {
            success: false,
            message: error.message
        }
    }
}
export const getOne = catchAsync(async (req, res, next) => {
    const { userId } = req
    const result = await updateCart(userId)
    const cart = await Cart.findOne({ userId }).populate([
        { path: 'items.productVariantId' },
        { path: 'items.productId', select: 'title images ratingAvg ratingCount' }])
    return res.status(200).json({
        success: true,
        message: !result.success ? result.message : '',
        data: cart
    })
})
export const clearCart = catchAsync(async (req, res, next) => {
    const { userId } = req
    const cart = await Cart.findOneAndUpdate({ userId }, { items: [], totalPrice: 0, finalPrice: 0 }, { new: true, runValidator: true })
    return res.status(200).json({
        success: true,
        message: 'Cart Has been Cleared',
        data: cart
    })
})
export const addItems = catchAsync(async (req, res, next) => {
    const { productVariantId } = req.body
    const { userId } = req
    await updateCart(userId)
    const productVariant = await ProductVariant.findById(productVariantId).populate('productId')
    if (!productVariant) {
        return next(new HandleERROR('Product variant not found', 404))
    }
    if (productVariant.quantity == 0) {
        return next(new HandleERROR('THIS PRODUCT RUN OUT OF STOCK', 400))
    }
    const cart = await Cart.findOne({ userId })
    if (!cart) return next(new HandleERROR('Cart not found', 404))
    
    let exist = false
    let available = true
    cart.totalPrice += productVariant.price
    cart.finalPrice += productVariant.finalPrice
    cart.items = (cart.items || []).map(item => {
        if (item.productVariantId.toString() == productVariantId.toString()) {
            item.cartQuantity++
            if (productVariant.quantity < item.cartQuantity) {
                available = false
            }

            exist = true
        }
        return item
    })
    if (!available) {
        return next(new HandleERROR('You can not Add more of this product', 400))
    }
    if (!exist) {
        cart.items.push({
            productId: productVariant.productId?._id,
            productVariantId, cartQuantity: 1,
            brandId: productVariant.productId?.brandId,
            categoryIds: productVariant.productId?.categoryIds
        })
    }
    const newCart = await cart.save()
    return res.status(200).json({
        success: true,
        message: 'Add item Successfully',
        data: newCart
    })
})


export const removeItem = catchAsync(async (req, res, next) => {
    const { productVariantId } = req.body
    const { userId } = req
    await updateCart(userId)
    const productVariant = await ProductVariant.findById(productVariantId)
    if (!productVariant) {
        return next(new HandleERROR('Product variant not found', 404))
    }

    const cart = await Cart.findOne({ userId })
    if (!cart) return next(new HandleERROR('Cart not found', 404))


    cart.items = (cart.items || []).filter(item => {
        if (item.productVariantId.toString() == productVariantId.toString()) {
            cart.totalPrice -= productVariant.price
            cart.finalPrice -= productVariant.finalPrice
            item.cartQuantity--
            if (item.cartQuantity == 0) {
                return false
            }


        }
        return true
    })

    const newCart = await cart.save()
    return res.status(200).json({
        success: true,
        message: 'remove item Successfully',
        data: newCart
    })
})