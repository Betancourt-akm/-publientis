const userModel = require("../../models/userModel")

const ADMIN_ROLES = ['ADMIN', 'OWNER']
const PRIVATE_FIELDS = '-password -verificationToken -verificationTokenExpires -passwordResetToken -passwordResetExpires'

// Cada persona edita sus datos de contacto. El rol, el correo y las demás cuentas
// solo los puede cambiar un administrador.
async function updateUser(req,res){
    try{
        const { userId , email, name, tel, phone, role, address} = req.body
        const isAdmin = ADMIN_ROLES.includes(req.user.role)
        const targetId = userId || String(req.userId)
        const isSelf = String(targetId) === String(req.userId)

        if (!isSelf && !isAdmin) {
            return res.status(403).json({
                message : "No tienes permiso para editar esta cuenta",
                success : false,
                error : true
            })
        }

        const target = await userModel.findById(targetId)
        if (!target) {
            return res.status(404).json({
                message : "Usuario no encontrado",
                success : false,
                error : true
            })
        }

        const changesRole = Boolean(role) && role !== target.role
        const changesEmail = Boolean(email) && String(email).trim().toLowerCase() !== target.email

        if ((changesRole || changesEmail) && !isAdmin) {
            return res.status(403).json({
                message : "Solo un administrador puede cambiar el rol o el correo de una cuenta",
                success : false,
                error : true
            })
        }

        const contact = tel || phone
        const payload = {
            ...( changesEmail && { email : String(email).trim().toLowerCase()}),
            ...( name && { name : name}),
            ...( contact && { tel : contact}),
            ...( changesRole && { role : role}),
            ...( address && { address : address}),
        }

        const updatedUser = await userModel.findByIdAndUpdate(targetId, payload, {
            new: true,
            runValidators: true
        }).select(PRIVATE_FIELDS)

        res.json({
            data : updatedUser,
            message : "Usuario actualizado",
            success : true,
            error : false
        })
    }catch(err){
        res.status(400).json({
            message : err.message || err,
            error : true,
            success : false
        })
    }
}


module.exports = updateUser
