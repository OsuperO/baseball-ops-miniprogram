Page({
  data: {
    matchId: '',
    matchTitle: '',
    fields: [
      { field: 'ab', label: '打数 (AB)', type: 'number', placeholder: '0' },
      { field: 'h', label: '安打 (H)', type: 'number', placeholder: '0' },
      { field: 'double', label: '二垒打 (2B)', type: 'number', placeholder: '0' },
      { field: 'triple', label: '三垒打 (3B)', type: 'number', placeholder: '0' },
      { field: 'hr', label: '本垒打 (HR)', type: 'number', placeholder: '0' },
      { field: 'bb', label: '保送 (BB)', type: 'number', placeholder: '0' },
      { field: 'hbp', label: '触身球(HBP)', type: 'number', placeholder: '0' },
      { field: 'sf', label: '牺牲飞 (SF)', type: 'number', placeholder: '0' }
    ],
    teamList: [],
    showModal: false,
    editingId: null,
    playerForm: { name:'', ab:0, h:0, double:0, triple:0, hr:0, bb:0, hbp:0, sf:0, error:'' }
  },

  // 页面加载时，获取传过来的比赛ID并读取数据
  onLoad(options) {
    if (options.id) {
      this.setData({ matchId: options.id, matchTitle: options.title || '比赛数据' });
      wx.setNavigationBarTitle({ title: this.data.matchTitle });
      
      // 读取本地保存的这场比赛的数据
      const savedData = wx.getStorageSync(options.id) || [];
      this.setData({ teamList: savedData });
    }
  },

  handleInput(e) { /* 同以前的逻辑 */
    const { form, field } = e.currentTarget.dataset;
    let value = e.detail.value;
    if (field !== 'name') value = parseInt(value) || 0;
    this.setData({ [`${form}.${field}`]: value });
  },

  calculateStats(data) { /* 同以前的逻辑 */
    const { ab, h, double, triple, hr, bb, hbp, sf } = data;
    if ((double + triple + hr) > h) return { error: '错误：长打之和不能大于总安打数' };
    const single = h - double - triple - hr;
    let obp = 0; const obpDen = ab + bb + hbp + sf;
    if (obpDen > 0) obp = (h + bb + hbp) / obpDen;
    let slg = 0; if (ab > 0) slg = (single + (2 * double) + (3 * triple) + (4 * hr)) / ab;
    return { error: '', obpVal: obp, slgVal: slg, opsVal: obp + slg, obp: obp.toFixed(3), slg: slg.toFixed(3), ops: (obp + slg).toFixed(3) };
  },

  openModal() { this.setData({ showModal: true, editingId: null, playerForm: { name:'', ab:0, h:0, double:0, triple:0, hr:0, bb:0, hbp:0, sf:0, error:'' } }); },
  
  editPlayer(e) {
    const id = e.currentTarget.dataset.id;
    const player = this.data.teamList.find(p => p.id === id);
    if (player) this.setData({ showModal: true, editingId: id, playerForm: { ...player, error: '' } });
  },
  closeModal() { this.setData({ showModal: false }); },

  // 保存球员数据并写入本地缓存
  savePlayer() {
    const form = this.data.playerForm;
    if (!form.name.trim()) return this.setData({ 'playerForm.error': '请输入姓名' });
    const res = this.calculateStats(form);
    if (res.error) return this.setData({ 'playerForm.error': res.error });
    
    let newList = [...this.data.teamList];
    const playerData = { ...form, id: this.data.editingId || Date.now().toString(), obp: res.obp, slg: res.slg, ops: res.ops, opsVal: res.opsVal };
    
    if (this.data.editingId) {
      const idx = newList.findIndex(p => p.id === this.data.editingId);
      if (idx > -1) newList[idx] = playerData;
    } else {
      newList.push(playerData);
    }
    newList.sort((a, b) => b.opsVal - a.opsVal);
    
    this.setData({ teamList: newList, showModal: false });
    this.saveDataToStorage(newList); // 存盘
  },

  // 删除并存盘
  deletePlayer(e) {
    wx.showModal({
      title: '确认', content: '确认删除？', confirmColor: '#ff4d4f',
      success: (res) => {
        if (res.confirm) {
          const newList = this.data.teamList.filter(item => item.id !== e.currentTarget.dataset.id);
          this.setData({ teamList: newList });
          this.saveDataToStorage(newList);
        }
      }
    });
  },

  // ================= 核心存盘逻辑 =================
  saveDataToStorage(list) {
    // 1. 保存球员详细数据
    wx.setStorageSync(this.data.matchId, list);
    
    // 2. 更新比赛列表的统计信息（人数）
    let matchList = wx.getStorageSync('my_match_list') || [];
    const matchIdx = matchList.findIndex(m => m.id === this.data.matchId);
    const now = new Date();
    const dateStr = `${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;

    if (matchIdx > -1) {
      matchList[matchIdx].playerCount = list.length;
    } else {
      matchList.unshift({ id: this.data.matchId, title: this.data.matchTitle, date: dateStr, playerCount: list.length });
    }
    wx.setStorageSync('my_match_list', matchList);
  },

  // ================= 核心导出为 Excel 功能 =================
  exportToExcel() {
    // 制作 TSV (制表符分隔) 数据，可以直接粘贴进 Excel 的单元格
    let exportStr = "排名\t姓名\t打数\t安打\t2B\t3B\tHR\t保送\t上垒率(OBP)\t长打率(SLG)\tOPS\n";
    
    this.data.teamList.forEach((p, index) => {
      exportStr += `${index+1}\t${p.name}\t${p.ab}\t${p.h}\t${p.double}\t${p.triple}\t${p.hr}\t${p.bb}\t${p.obp}\t${p.slg}\t${p.ops}\n`;
    });

    wx.setClipboardData({
      data: exportStr,
      success: () => {
        wx.showModal({
          title: '导出成功',
          content: '表格数据已复制到您的手机剪贴板。请打开微信文件传输助手、备忘录或 Excel 表格，直接【粘贴】即可！',
          showCancel: false,
          confirmColor: '#2ea169'
        });
      }
    });
  }
});