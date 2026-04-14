Page({
  data: {
    userInfo: {
      avatarUrl: '',
      nickName: ''
    },
    playerStats: {
      ops: '0.000',
      speed: '',
      habit: '',
      position: '',
      team: '',
      number: '',
      years: ''
    },
    isEditing: false,
    editStats: {}
  },

  onLoad() {
    const storedUserInfo = wx.getStorageSync('my_user_info');
    const storedStats = wx.getStorageSync('player_stats');
    if (storedUserInfo) this.setData({ userInfo: storedUserInfo });
    if (storedStats) this.setData({ playerStats: storedStats });
  },

  onChooseAvatar(e) {
    this.setData({ 'userInfo.avatarUrl': e.detail.avatarUrl });
    wx.setStorageSync('my_user_info', this.data.userInfo);
  },

  onInputNickname(e) {
    const nickName = e.detail.value;
    if (nickName) {
      this.setData({ 'userInfo.nickName': nickName });
      wx.setStorageSync('my_user_info', this.data.userInfo);
    }
  },

  openEditModal() {
    this.setData({ isEditing: true, editStats: { ...this.data.playerStats } });
  },

  closeEditModal() {
    this.setData({ isEditing: false });
  },

  onStatInput(e) {
    const field = e.currentTarget.dataset.field;
    this.setData({ [`editStats.${field}`]: e.detail.value });
  },

  saveStats() {
    this.setData({ playerStats: this.data.editStats, isEditing: false });
    wx.setStorageSync('player_stats', this.data.playerStats);
    wx.showToast({ title: '保存成功', icon: 'success' });
  },

  // =============== 核心：高仿页面的海报导出功能 ===============
  exportImage() {
    wx.showLoading({ title: '生成海报中...' });
    const ctx = wx.createCanvasContext('shareCanvas');
    const stats = this.data.playerStats;
    const name = this.data.userInfo.nickName || '棒球小子';
    const avatar = this.data.userInfo.avatarUrl || '/images/default-avatar.png'; // 确保你有默认图，或留空

    // 辅助函数：画圆角矩形
    const fillRoundRect = (x, y, w, h, r, color) => {
      ctx.save();
      ctx.beginPath();
      ctx.setFillStyle(color);
      ctx.arc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
      ctx.lineTo(x + w - r, y);
      ctx.arc(x + w - r, y + r, r, Math.PI * 1.5, Math.PI * 2);
      ctx.lineTo(x + w, y + h - r);
      ctx.arc(x + w - r, y + h - r, r, 0, Math.PI * 0.5);
      ctx.lineTo(x + r, y + h);
      ctx.arc(x + r, y + h - r, r, Math.PI * 0.5, Math.PI);
      ctx.lineTo(x, y + r);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    // 1. 画最底层背景（暖灰底色）
    ctx.setFillStyle('#F0EAE8');
    ctx.fillRect(0, 0, 400, 700);

    // 2. 画昵称的半透明胶囊背景 和 文字
    fillRoundRect(110, 150, 180, 40, 20, 'rgba(0, 0, 0, 0.05)');
    ctx.setFillStyle('#333333');
    ctx.setFontSize(22);
    ctx.setTextAlign('center');
    ctx.font = 'normal bold 22px sans-serif';
    ctx.fillText(name, 200, 178);

    // 3. 画主体薄荷绿大卡片
    const cardX = 20, cardY = 220, cardW = 360, cardH = 410;
    fillRoundRect(cardX, cardY, cardW, cardH, 15, '#B5E6CA');

    // 4. 画卡片标题 "棒球档案" 和前面的竖线
    ctx.setFillStyle('#4CAF50');
    ctx.fillRect(cardX + 15, cardY + 20, 6, 22);
    ctx.setFillStyle('#333333');
    ctx.setTextAlign('left');
    ctx.setFontSize(20);
    ctx.fillText('棒球档案', cardX + 30, cardY + 38);

    // 5. 画小白卡片网格
    const drawGridItem = (x, y, label, value) => {
      fillRoundRect(x, y, 165, 75, 8, '#FFFFFF'); // 画白色小方块
      ctx.setFillStyle('#888888');
      ctx.setFontSize(14);
      ctx.font = 'normal normal 14px sans-serif';
      ctx.fillText(label, x + 15, y + 25); // 标题
      ctx.setFillStyle('#333333');
      ctx.setFontSize(18);
      ctx.fillText(value, x + 15, y + 55); // 数值
    };

    // 定义卡片坐标 (两列布局)
    const col1 = cardX + 10;
    const col2 = cardX + 185;
    const row1 = cardY + 60, row2 = cardY + 145, row3 = cardY + 230, row4 = cardY + 315;

    drawGridItem(col1, row1, 'OPS', stats.ops || '0.000');
    drawGridItem(col2, row1, '最高球速', `${stats.speed || '-'} km/h`);
    drawGridItem(col1, row2, '投打习惯', stats.habit || '-');
    drawGridItem(col2, row2, '守备位置', stats.position || '-');
    drawGridItem(col1, row3, '所属球队', stats.team || '-');
    drawGridItem(col2, row3, '背号', stats.number || '-');
    drawGridItem(col1, row4, '球龄', `${stats.years || '-'} 年`);

    // 6. 准备画头像（因为头像是网络/本地图片，需要异步加载）
    const drawFinal = (avatarPath) => {
      if (avatarPath) {
        // 画头像背景白框
        fillRoundRect(150, 40, 100, 100, 15, '#FFFFFF');
        // 画头像图片
        ctx.save();
        ctx.beginPath();
        ctx.arc(200, 90, 46, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avatarPath, 154, 44, 92, 92);
        ctx.restore();
      }

      // 执行渲染并导出
      ctx.draw(false, () => {
        setTimeout(() => {
          wx.canvasToTempFilePath({
            canvasId: 'shareCanvas',
            success: (res) => {
              wx.hideLoading();
              wx.saveImageToPhotosAlbum({
                filePath: res.tempFilePath,
                success: () => wx.showToast({ title: '保存成功', icon: 'success' }),
                fail: () => wx.showToast({ title: '已取消保存', icon: 'none' })
              });
            }
          });
        }, 500); // 延迟半秒确保绘制完成
      });
    };

    // 如果有头像，先获取图片信息再画，防止报错
    if (avatar && avatar !== '/images/default-avatar.png') {
      wx.getImageInfo({
        src: avatar,
        success: (res) => drawFinal(res.path),
        fail: () => drawFinal(null) // 获取失败就不画头像
      });
    } else {
      drawFinal(null); // 没有头像直接画
    }
  }
});