document.addEventListener('DOMContentLoaded', () => {
    const addBtn = document.getElementById('addBtn');
    const tableBody = document.getElementById('tableBody');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const exportBtn = document.getElementById('exportBtn');

    let campaigns = JSON.parse(localStorage.getItem('campaigns')) || [];

    function saveCampaigns() {
        localStorage.setItem('campaigns', JSON.stringify(campaigns));
    }

    function calculateMetrics(c) {
        const impressions = Number(c.impressions) || 0;
        const clicks = Number(c.clicks) || 0;
        const leads = Number(c.leads) || 0;
        const sales = Number(c.sales) || 0;
        const revenue = Number(c.revenue) || 0;
        const budget = Number(c.budget) || 0;

        const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : 0;
        const cr = clicks > 0 ? ((leads / clicks) * 100).toFixed(2) : 0;
        const cpl = leads > 0 ? (budget / leads).toFixed(2) : '-';
        const profit = revenue - budget;
        const roi = budget > 0 ? (((revenue - budget) / budget) * 100).toFixed(2) : 0;

        return { ctr, cr, cpl, profit, roi };
    }

    function renderTable(filter = 'all') {
        tableBody.innerHTML = '';
        const filtered = filter === 'all' ? campaigns : campaigns.filter(c => c.vertical === filter);

        // Сортировка по ROI (убывание)
        filtered.sort((a, b) => calculateMetrics(b).roi - calculateMetrics(a).roi);

        filtered.forEach((c, idx) => {
            const m = calculateMetrics(c);
            const isProfit = m.profit >= 0;
            const profitClass = isProfit ? 'profit' : 'loss';
            const rowClass = isProfit && m.roi >= 50 ? 'top-row' : (!isProfit ? 'bad-row' : '');

            const tr = document.createElement('tr');
            tr.className = rowClass;
            tr.innerHTML = `
        <td>${c.offer}</td>
        <td>${c.creative}</td>
        <td>${c.source}</td>
        <td>${c.geo}</td>
        <td>${c.vertical}</td>
        <td>${c.budget.toLocaleString()} ₽</td>
        <td>${m.ctr}%</td>
        <td>${m.cr}%</td>
        <td>${m.cpl} ₽</td>
        <td class="metric-cell ${profitClass}">${m.profit >= 0 ? '+' : ''}${m.profit.toLocaleString()} ₽</td>
        <td class="metric-cell ${profitClass}">${m.roi}%</td>
      `;
            tableBody.appendChild(tr);
        });
    }

    addBtn.addEventListener('click', () => {
        const newCampaign = {
            offer: document.getElementById('offer').value,
            creative: document.getElementById('creative').value,
            source: document.getElementById('source').value,
            geo: document.getElementById('geo').value,
            vertical: document.getElementById('vertical').value,
            budget: document.getElementById('budget').value,
            impressions: document.getElementById('impressions').value,
            clicks: document.getElementById('clicks').value,
            leads: document.getElementById('leads').value,
            sales: document.getElementById('sales').value,
            revenue: document.getElementById('revenue').value,
            id: Date.now()
        };

        campaigns.push(newCampaign);
        saveCampaigns();
        renderTable();

        // Очистка формы
        document.querySelectorAll('input, select').forEach(el => el.value = '');
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', e => {
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderTable(e.target.dataset.filter);
        });
    });

    exportBtn.addEventListener('click', () => {
        let csv = 'Оффер,Креатив,Источник,Гео,Вертикаль,Бюджет,Показы,Клики,Лиды,Продажи,Выручка,CTR,CR,CPL,Прибыль,ROI\n';
        campaigns.forEach(c => {
            const m = calculateMetrics(c);
            csv += `${c.offer},${c.creative},${c.source},${c.geo},${c.vertical},${c.budget},${c.impressions},${c.clicks},${c.leads},${c.sales},${c.revenue},${m.ctr},${m.cr},${m.cpl},${m.profit},${m.roi}\n`;
        });
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'campaigns-export.csv';
        a.click();
    });

    renderTable();
});
