const Joi=require('joi')
const {handleValidation}=require('../utils/validationHandler')

const idSchema=Joi.object({
    id:Joi.string().hex().length(24).required().messages({
        'string.base':'Id must be a string',
        'string.hex':'Id must be a valid MongoDB ObjectId',
        'string.length':'Id must be 24 characters long',
        'any.required':'Id is required'
    })
})

module.exports={
    validateObjectId:handleValidation(idSchema,"params")
}