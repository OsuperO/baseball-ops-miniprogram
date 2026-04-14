Page({
  data: {
    matchId: '',
    matchTitle: '',
    inningNum: '',
    inningHalf: '上',
    batOrder: '', // 新增棒次
    batter: '',
    selectedResult: '',
    errorMsg: '',
    resultOptions: [
      { code: '1B', name: '一垒安打(1B)', type: 'good' },
      { code: '2B', name: '二垒打(2B)', type: 'good' },
      { code: '3B', name: '三垒打(3B)', type: 'good' },
      { code: 'HR', name: '本垒打(HR)', type: 'good' },
      { code: 'BB', name: '四坏保送(BB)', type: 'good' },
      { code: 'IBB', name: '敬远(故意四坏)', type: 'good' },
      { code: 'HBP', name: '触身球/死球(HBP)', type: 'good' },
      { code: 'E', name: '失误上垒(ROE)', type: 'good' },
      { code: 'K', name: '挥棒三振(K)', type: 'bad' },
      { code: 'KL', name: '见逃三振 (KL)', type: 'bad' },
      { code: 'GO', name: '地滚球出局(GO)', type: 'bad' },
      { code: 'FO', name: '高飞球接杀 (FO)', type: 'bad' },
      { code: 'LO', name: '平飞接杀 (LO)', type: 'bad' },
      { code: 'GDP', name: '地滚双杀(GDP)', type: 'bad' },
      { code: 'FC', name: '野手选择 (FC)', type: 'neutral' },
      { code: 'SH', name: '牺牲触击 (SH)', type: 'neutral' },
      { code: 'SF', name: '牺牲高飞 (SF)', type: 'neutral' }
    ],
    records: [],

    showBackToTop: false
  },

  onPageScroll: function (e) {
    // 只要向下滑动超过了 300px，就把按钮弹出来
    if (e.scrollTop > 300) {
      this.setData({ showBackToTop: true });
    } else {
      // 否则隐藏它
      this.setData({ showBackToTop: false });
    }
  },

  scrollToTop: function () {
    wx.pageScrollTo({
      scrollTop: 0,   // 0 就代表最顶端
      duration: 300   // 用 0.3 秒的时间滑上去
    });
  },


  // 加载数据
  onLoad(options) {
    if (options.id) {
      this.setData({ matchId: options.id, matchTitle: options.title || '打席流水' });
      wx.setNavigationBarTitle({ title: this.data.matchTitle });
      const savedData = wx.getStorageSync(options.id) || [];
      this.setData({ records: savedData });
    }
  },

  inputInningNum(e) { this.setData({ inningNum: e.detail.value, errorMsg: '' }); },
  toggleHalf(e) { this.setData({ inningHalf: e.currentTarget.dataset.half, errorMsg: '' }); },
  inputBatOrder(e) { this.setData({ batOrder: e.detail.value, errorMsg: '' }); },
  inputBatter(e) { this.setData({ batter: e.detail.value, errorMsg: '' }); },
  selectResult(e) { this.setData({ selectedResult: e.currentTarget.dataset.code, errorMsg: '' }); },

  addRecord() {
    const { inningNum, inningHalf, batOrder, batter, selectedResult, resultOptions, records } = this.data;
    if (!inningNum) return this.setData({ errorMsg: '请输入第几局' });
    if (!batter.trim()) return this.setData({ errorMsg: '请输入击球员' });
    if (!selectedResult) return this.setData({ errorMsg: '请选择打击结果' });

    const resultDetail = resultOptions.find(item => item.code === selectedResult);

    const newRecord = {
      id: Date.now().toString(),
      inning: `${inningNum}${inningHalf}`,
      batOrder: batOrder, // 记录棒次
      batter: batter,
      resultCode: selectedResult,
      resultName: resultDetail.name,
      symbol: resultDetail.symbol || selectedResult,
      type: resultDetail.type
    };

    let newList = [newRecord, ...records];
    this.setData({
      records: newList,
      batter: '',          
      selectedResult: '',  
      errorMsg: ''
    });
    
    // 如果录入了棒次，自动加1（比如刚录完3棒，自动变成4棒，极大加快速度）
    if(batOrder && !isNaN(parseInt(batOrder))) {
      this.setData({ batOrder: (parseInt(batOrder) % 9) + 1 }); // 9棒之后回1棒
    }

    this.saveDataToStorage(newList);
    wx.showToast({ title: '记录成功', icon: 'success' });
  },

  deleteRecord(e) {
    const id = e.currentTarget.dataset.id;
    wx.showModal({
      title: '确认删除', content: '确定删除这条记录吗？', confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          const newList = this.data.records.filter(item => item.id !== id);
          this.setData({ records: newList });
          this.saveDataToStorage(newList);
        }
      }
    });
  },

  // 存入本地缓存
  saveDataToStorage(list) {
    wx.setStorageSync(this.data.matchId, list);
    let rList = wx.getStorageSync('my_record_list') || [];
    const idx = rList.findIndex(m => m.id === this.data.matchId);
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
    if (idx > -1) {
       rList[idx].playCount = list.length;
    } else {
       rList.unshift({ id: this.data.matchId, title: this.data.matchTitle, date: dateStr, playCount: list.length });
    }
    wx.setStorageSync('my_record_list', rList);
  },

  // ================= 新增导出流水 Excel 功能 =================
  exportToExcel() {
    let exportStr = "局数\t棒次\t击球员\t记号\t结果名称\n";
    // 注意：展示是倒序的，导出时我们反转过来，按顺序列出
    let exportList = [...this.data.records].reverse();
    
    exportList.forEach(p => {
      exportStr += `${p.inning}\t${p.batOrder||'--'}\t${p.batter}\t${p.symbol}\t${p.resultName}\n`;
    });

    wx.setClipboardData({
      data: exportStr,
      success: () => wx.showModal({ title: '导出成功', content: '流水数据已复制。可直接去 Excel 粘贴！', showCancel: false, confirmColor: '#2ea169' })
    });
  }
});
