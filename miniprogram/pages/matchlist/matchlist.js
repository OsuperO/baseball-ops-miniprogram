Page({
  data: {
    matchList: []
  },

  // 每次显示页面时，重新读取本地存储的比赛列表
  onShow() {
    const list = wx.getStorageSync('my_match_list') || [];
    this.setData({ matchList: list });
  },

  // 新建比赛
  createNewMatch() {
    // 自动生成当天的日期作为默认标题
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
    const newId = 'match_' + Date.now();
    
    // 跳转到 team 页面，并带上 id 和 标题
    wx.navigateTo({
      url: `/pages/team/team?id=${newId}&title=${dateStr} 比赛`
    });
  },

  // 点击过往记录，进入对应的比赛
  goToTeam(e) {
    const { id, title } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/team/team?id=${id}&title=${title}`
    });
  }
});