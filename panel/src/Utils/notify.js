import React from 'react'
import toast from 'react-hot-toast'


export default function notify(type , message) {
    toast[type](message , {
        position : "bottom-center",
        duration : 5000,
    })
}
