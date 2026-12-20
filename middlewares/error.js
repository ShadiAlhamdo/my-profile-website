const notFound=(req,res)=>res.status(404).json({message:'Not found'});
const errorHandler=(err,req,res,next)=>{
 if(res.headersSent)return next(err);
 const status=Number(err.statusCode||err.status|| (res.statusCode>=400?res.statusCode:500));
 const code=status>=400&&status<=599?status:500;
 res.status(code).json({message:code>=500?'Internal server error':'Request could not be processed.'});
};
module.exports={notFound,errorHandler};
