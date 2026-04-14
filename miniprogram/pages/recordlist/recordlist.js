Page({
  data: { recordList: [] },
  onShow() {
    const list = wx.getStorageSync('my_record_list') || [];
    this.setData({ recordList: list });
  },
  createNewRecord() {
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
    const newId = 'record_' + Date.now();
    wx.navigateTo({ url: `/pages/records/records?id=${newId}&title=${dateStr} 打席记录` });
  },
  goToRecords(e) {
    const { id, title } = e.currentTarget.dataset;
    wx.navigateTo({ url: `/pages/records/records?id=${id}&title=${title}` });
  }
});