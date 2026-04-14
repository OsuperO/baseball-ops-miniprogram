Page({
  data: {
    fields: [
      { field: 'ab', label: '打数 (AB)', type: 'number', placeholder: '0' },
      { field: 'h', label: '安打 (H)', type: 'number', placeholder: '0' },
      { field: 'double', label: '二垒打 (2B)', type: 'number', placeholder: '0' },
      { field: 'triple', label: '三垒打 (3B)', type: 'number', placeholder: '0' },
      { field: 'hr', label: '本垒打 (HR)', type: 'number', placeholder: '0' },
      { field: 'bb', label: '保送 (BB)', type: 'number', placeholder: '0' },
      { field: 'hbp', label: '触身球 (HBP)', type: 'number', placeholder: '0' },
      { field: 'sf', label: '牺牲飞 (SF)', type: 'number', placeholder: '0' }
    ],
    single: { ab:0, h:0, double:0, triple:0, hr:0, bb:0, hbp:0, sf:0, obp:'0.000', slg:'0.000', ops:'0.000', showResult:false, error:'' }
  },
  handleInput(e) {
    const { form, field } = e.currentTarget.dataset;
    let value = parseInt(e.detail.value) || 0;
    this.setData({ [`${form}.${field}`]: value });
  },
  calculateStats(data) {
    const { ab, h, double, triple, hr, bb, hbp, sf } = data;
    if ((double + triple + hr) > h) return { error: '错误：长打之和不能大于总安打数' };
    const single = h - double - triple - hr;
    let obp = 0; const obpDen = ab + bb + hbp + sf;
    if (obpDen > 0) obp = (h + bb + hbp) / obpDen;
    let slg = 0; if (ab > 0) slg = (single + (2 * double) + (3 * triple) + (4 * hr)) / ab;
    return { error: '', obpVal: obp, slgVal: slg, opsVal: obp + slg, obp: obp.toFixed(3), slg: slg.toFixed(3), ops: (obp + slg).toFixed(3) };
  },
  calcSingleOPS() {
    const res = this.calculateStats(this.data.single);
    if (res.error) this.setData({ 'single.error': res.error, 'single.showResult': false });
    else this.setData({ 'single.obp': res.obp, 'single.slg': res.slg, 'single.ops': res.ops, 'single.error': '', 'single.showResult': true });
  }
});