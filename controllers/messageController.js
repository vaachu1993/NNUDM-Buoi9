const Message = require('../schemas/Message');
const mongoose = require('mongoose');

const messageController = {
  // 1. Lấy toàn bộ tin nhắn giữa người dùng hiện tại và một userID cụ thể
  getMessagesBetweenUsers: async (req, res) => {
    try {
      const currentUserID = req.user._id;
      const { userID } = req.params;

      const messages = await Message.find({
        $or: [
          { from: currentUserID, to: userID },
          { from: userID, to: currentUserID }
        ]
      })
      .sort({ createdAt: 1 }) // Sắp xếp theo thời gian tăng dần
      .populate('from', 'username fullName avatarUrl')
      .populate('to', 'username fullName avatarUrl');

      return res.status(200).json({
        success: true,
        data: messages
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // 2. Gửi tin nhắn mới (Hỗ trợ file qua Multer)
  sendMessage: async (req, res) => {
    try {
      const from = req.user._id;
      const { to, text } = req.body;
      let contentType = 'text';
      let messageText = text;

      // Kiểm tra nếu có file từ Multer
      if (req.file) {
        contentType = 'file';
        messageText = req.file.path.replace(/\\/g, '/'); // Chuẩn hóa đường dẫn file
      }

      if (!messageText && contentType === 'text') {
        return res.status(400).json({
          success: false,
          message: "Nội dung tin nhắn không được để trống"
        });
      }

      const newMessage = new Message({
        from,
        to,
        messageContent: {
          contentType,
          text: messageText
        }
      });

      await newMessage.save();

      // --- SOCKET.IO REAL-TIME ---
      const io = req.app.get("socketio");
      if (io) {
        // Gửi tin nhắn cho người nhận (nếu họ đang join room theo _id)
        io.to(to.toString()).emit("newMessage", {
          ...newMessage._doc,
          from: {
            _id: req.user._id,
            username: req.user.username,
            fullName: req.user.fullName,
            avatarUrl: req.user.avatarUrl
          }
        });

        // Gửi xác nhận cho chính người gửi (để đồng bộ hóa các tab nếu cần)
        io.to(from.toString()).emit("newMessage", newMessage);
      }
      // ----------------------------

      return res.status(201).json({
        success: true,
        data: newMessage
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  },

  // 3. Lấy danh sách tin nhắn cuối cùng của mỗi cuộc hội thoại
  getLastMessages: async (req, res) => {
    try {
      const currentUserID = new mongoose.Types.ObjectId(req.user._id);

      const lastMessages = await Message.aggregate([
        {
          // Bước 1: Lọc tin nhắn của người dùng hiện tại (với tư cách người gửi hoặc nhận)
          $match: {
            $or: [{ from: currentUserID }, { to: currentUserID }]
          }
        },
        {
          // Bước 2: Sắp xếp theo thời gian giảm dần
          $sort: { createdAt: -1 }
        },
        {
          // Bước 3: Xác định đối phương trong cuộc hội thoại
          $addFields: {
            chatPartner: {
              $cond: {
                if: { $eq: ["$from", currentUserID] },
                then: "$to",
                else: "$from"
              }
            }
          }
        },
        {
          // Bước 4: Nhóm theo đối phương, lấy tin nhắn đầu tiên (chính là tin cuối cùng do đã sort)
          $group: {
            _id: "$chatPartner",
            lastMessage: { $first: "$$ROOT" }
          }
        },
        {
          // Bước 5: Lấy thông tin user đối phương
          $lookup: {
            from: "users", // Tên collection (thường là số nhiều)
            localField: "_id",
            foreignField: "_id",
            as: "partnerInfo"
          }
        },
        {
          // Giải nén mảng partnerInfo
          $unwind: "$partnerInfo"
        },
        {
          // Bước 6: Định dạng lại kết quả trả về
          $project: {
            _id: 0,
            partner: {
              _id: "$partnerInfo._id",
              username: "$partnerInfo.username",
              fullName: "$partnerInfo.fullName",
              avatarUrl: "$partnerInfo.avatarUrl"
            },
            lastMessage: {
              content: "$lastMessage.messageContent",
              createdAt: "$lastMessage.createdAt",
              from: "$lastMessage.from",
              to: "$lastMessage.to"
            }
          }
        },
        {
            $sort: { "lastMessage.createdAt": -1 }
        }
      ]);

      return res.status(200).json({
        success: true,
        data: lastMessages
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
};

module.exports = messageController;
