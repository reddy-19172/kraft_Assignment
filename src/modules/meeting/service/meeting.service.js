const { Op } = require("sequelize");
const Meeting = require("../model/meeting.model");
const ApiError = require("../../../utils/ApiError");

async function checkConflict({ userId, startTime, endTime, excludeId }) {
  return Meeting.findOne({
    where: {
      userId,
      ...(excludeId && { id: { [Op.ne]: excludeId } }),
      startTime: { [Op.lt]: endTime },
      endTime: { [Op.gt]: startTime }
    }
  });
}

async function createMeeting(data) {
  if (new Date(data.startTime) >= new Date(data.endTime)) {
    throw new ApiError(400, "startTime must be before endTime");
  }

  const conflict = await checkConflict(data);
  if (conflict) {
    throw new ApiError(400, "Time slot already booked");
  }

  return Meeting.create(data);
}

async function getMeetings(query) {
  const where = {};
  if (query.userId) where.userId = query.userId;
  return Meeting.findAll({ where });
}

async function getMeetingById(id) {
  const meeting = await Meeting.findByPk(id);
  if (!meeting) throw new ApiError(404, "Meeting not found");
  return meeting;
}

async function updateMeeting(id, data) {
  const meeting = await getMeetingById(id);

  if (new Date(data.startTime) >= new Date(data.endTime)) {
    throw new ApiError(400, "startTime must be before endTime");
  }

  const conflict = await checkConflict({
    ...data,
    userId: meeting.userId,
    excludeId: id
  });

  if (conflict) {
    throw new ApiError(400, "Time slot already booked");
  }

  return meeting.update(data);
}

async function deleteMeeting(id) {
  const meeting = await getMeetingById(id);
  await meeting.destroy();
}

module.exports = {
  createMeeting,
  getMeetings,
  getMeetingById,
  updateMeeting,
  deleteMeeting
};
