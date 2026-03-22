const router = require('express').Router();
const authMiddleware = require('../middleware/auth.middleware');

const {createGroup,getGroups}= require('../controller/groupController');


router.post('/create',authMiddleware,createGroup);
router.get('/',authMiddleware,getGroups);
module.exports=router;