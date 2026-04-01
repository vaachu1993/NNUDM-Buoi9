var express = require('express');
var router = express.Router();
const { CheckLogin } = require('../utils/authHandler');
const messageController = require('../controllers/messageController');
const { uploadChatFile } = require('../utils/uploadHandler');

// Áp dụng CheckLogin cho tất cả các route bên dưới
router.use(CheckLogin);

/**
 * @route   GET /api/v1/messages/
 * @desc    Lấy danh sách các cuộc hội thoại cuối cùng
 * @access  Private
 */
router.get('/', messageController.getLastMessages);

/**
 * @route   GET /api/v1/messages/:userID
 * @desc    Lấy toàn bộ tin nhắn giữa current user và target user
 * @access  Private
 */
router.get('/:userID', messageController.getMessagesBetweenUsers);

/**
 * @route   POST /api/v1/messages/
 * @desc    Gửi tin nhắn mới (hỗ trợ text và file)
 * @access  Private
 */
// Sử dụng field name 'file' cho Multer
router.post('/', uploadChatFile.single('file'), messageController.sendMessage);

module.exports = router;
