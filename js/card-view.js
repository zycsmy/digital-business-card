/**
 * 电子名片展示页逻辑
 * 解析 URL 参数，显示名片信息
 */

document.addEventListener('DOMContentLoaded', () => {
    parseURLParams();
    initCopyButtons();
    initSaveContact();
});

// 解析 URL 参数
function parseURLParams() {
    const params = new URLSearchParams(window.location.search);
    
    // 获取名片数据
    const name = params.get('name') || '';
    const age = params.get('age') || '';
    const company = params.get('company') || '';
    const position = params.get('position') || '';
    const phone = params.get('phone') || '';
    const email = params.get('email') || '';
    const qq = params.get('qq') || '';
    const wechat = params.get('wechat') || '';
    const industry = params.get('industry') || '';
    const address = params.get('address') || '';
    const bio = params.get('bio') || '';
    const website = params.get('website') || '';
    const photo = params.get('photo') || '';

    if (!name) {
        showError();
        return;
    }

    // 渲染名片信息
    renderCard({
        name, age, company, position, phone, email, qq, wechat,
        industry, address, bio, website, photo
    });
}

// 渲染名片
function renderCard(data) {
    // 隐藏加载状态，显示名片
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('cardView').style.display = 'block';

    // 基本信息
    document.getElementById('displayName').textContent = data.name;

    const positionText = [];
    if (data.position) positionText.push(data.position);
    if (data.age) positionText.push(`Age: ${data.age}`);
    document.getElementById('displayPosition').textContent = positionText.join(' | ');

    document.getElementById('displayCompany').textContent = data.company;

    // 照片
    if (data.photo) {
        const photoEl = document.getElementById('displayPhoto');
        photoEl.src = data.photo;
        photoEl.style.display = 'block';
    }

    // 联系方式
    updateDisplayContact('displayPhone', 'valuePhone', data.phone);
    updateDisplayContact('displayEmail', 'valueEmail', data.email);
    updateDisplayContact('displayWechat', 'valueWechat', data.wechat);
    updateDisplayContact('displayQQ', 'valueQQ', data.qq);

    // 底部信息
    const detailsParts = [];
    if (data.industry) {
        document.getElementById('displayIndustry').textContent = `Industry: ${data.industry}`;
        document.getElementById('displayIndustry').style.display = 'block';
        detailsParts.push(true);
    }
    if (data.address) {
        document.getElementById('displayAddress').textContent = `Address: ${data.address}`;
        document.getElementById('displayAddress').style.display = 'block';
        detailsParts.push(true);
    }
    if (data.website) {
        const websiteEl = document.getElementById('displayWebsite');
        websiteEl.innerHTML = `Website: <a href="${data.website}" target="_blank">${data.website}</a>`;
        websiteEl.style.display = 'block';
        detailsParts.push(true);
    }
    if (data.bio) {
        document.getElementById('displayBio').textContent = data.bio;
        document.getElementById('displayBio').style.display = 'block';
        detailsParts.push(true);
    }

    if (detailsParts.length === 0) {
        document.getElementById('displayDetails').style.display = 'none';
    }
}

// 更新展示联系行
function updateDisplayContact(containerId, valueId, value) {
    const container = document.getElementById(containerId);
    const valueEl = document.getElementById(valueId);
    if (value) {
        container.style.display = 'flex';
        valueEl.textContent = value;
    } else {
        container.style.display = 'none';
    }
}

// 显示错误状态
function showError() {
    document.getElementById('loadingState').style.display = 'none';
    document.getElementById('errorState').style.display = 'block';
}

// 初始化复制按钮
function initCopyButtons() {
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const targetId = e.target.getAttribute('data-target');
            const textToCopy = document.getElementById(targetId).textContent;
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                showToast();
            }).catch(() => {
                // 降级方案
                const textarea = document.createElement('textarea');
                textarea.value = textToCopy;
                document.body.appendChild(textarea);
                textarea.select();
                document.execCommand('copy');
                document.body.removeChild(textarea);
                showToast();
            });
        });
    });
}

// 显示复制成功提示
function showToast() {
    const toast = document.getElementById('toast');
    toast.classList.add('show');
    setTimeout(() => {
        toast.classList.remove('show');
    }, 2000);
}

// 保存到通讯录（生成 vCard）
function initSaveContact() {
    const saveBtn = document.getElementById('saveContactBtn');
    saveBtn.addEventListener('click', () => {
        const params = new URLSearchParams(window.location.search);
        
        // 构建 vCard 数据
        let vcard = 'BEGIN:VCARD\nVERSION:3.0\n';
        vcard += `FN:${params.get('name') || ''}\n`;
        if (params.get('company')) vcard += `ORG:${params.get('company')}\n`;
        if (params.get('position')) vcard += `TITLE:${params.get('position')}\n`;
        if (params.get('phone')) vcard += `TEL:${params.get('phone')}\n`;
        if (params.get('email')) vcard += `EMAIL:${params.get('email')}\n`;
        if (params.get('website')) vcard += `URL:${params.get('website')}\n`;
        if (params.get('address')) vcard += `ADR:${params.get('address')}\n`;
        vcard += 'END:VCARD';

        // 下载 vcf 文件
        const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${params.get('name') || 'contact'}.vcf`;
        link.click();
        URL.revokeObjectURL(link.href);
    });
}
