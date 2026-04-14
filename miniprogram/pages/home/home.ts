Page({
  data: {
    // 这里可以存放首页需要的数据，目前为空即可
  },

  // 1. 点击上方蓝色卡片 -> 跳转到【单次计算 OPS】页面
  onClickApply() {
    wx.navigateTo({
      url: '/pages/ops/ops'
    });
  }, // 注意这里是英文半角逗号

  // 2. 点击下方黄色卡片 -> 跳转到【球队数据排名】页面
  onClickList() {
    wx.navigateTo({
      url: '/pages/matchlist/matchlist'
    });
  }, // 注意这里也是英文半角逗号

  // 3. 点击下方粉色卡片 -> 跳转到【比赛记录】页面
  // 注意：函数名改成了 onClickRecords，避免和上面的重复
  onClickRecords() {
    wx.navigateTo({
      url: '/pages/recordlist/recordlist'
    });
  }
})