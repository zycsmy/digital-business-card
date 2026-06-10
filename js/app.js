/**
 * 电子名片主程序
 */

// 名片数据
const cardData = {
    name: '',
    age: '',
    company: '',
    position: '',
    phone: '',
    email: '',
    qq: '',
    wechat: '',
    industry: '',
    address: '',
    bio: '',
    website: '',
    photo: ''
};

// DOM 元素
const form = document.getElementById('cardForm');
const photoInput = document.getElementById('photoInput');
const photoUpload = document.getElementById('photoUpload');
const photoPreview = document.getElementById('photoPreview');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');
const cardArea = document.getElementById('cardArea');

// 初始化
document.addEventListener('DOMContentLoaded', () => {
    initEventListeners();
    updatePreview();
});

// 绑定事件
function initEventListeners() {
    // 照片上传
    photoUpload.addEventListener('click', () => photoInput.click());
    photoInput.addEventListener('change', handlePhotoUpload);

    // 表单输入 - 实时预览
    const inputs = form.querySelectorAll('input, textarea');
    inputs.forEach(input => {
        input.addEventListener('input', (e) => {
            cardData[e.target.name] = e.target.value;
            updatePreview();
        });
    });

    // 下载按钮
    downloadBtn.addEventListener('click', generateCardImage);

    // 重置按钮
    resetBtn.addEventListener('click', resetForm);
}

// 处理照片上传
function handlePhotoUpload(e) {
    const file = e.target.files[0];
    if (!file) return;

    // 验证文件类型
    if (!file.type.startsWith('image/')) {
        alert('请选择图片文件 / Please select an image file');
        return;
    }

    // 验证文件大小（限制 5MB）
    if (file.size > 5 * 1024 * 1024) {
        alert('图片大小不能超过 5MB / Image size cannot exceed 5MB');
        return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
        const dataUrl = event.target.result;
        cardData.photo = dataUrl;

        // 更新表单中的照片预览
        photoPreview.src = dataUrl;
        photoPreview.style.display = 'block';
        photoUpload.querySelector('.photo-placeholder').style.display = 'none';

        // 更新名片预览中的照片
        const cardPhoto = document.getElementById('cardPhoto');
        cardPhoto.src = dataUrl;
        cardPhoto.style.display = 'block';
    };
    reader.readAsDataURL(file);
}

// 更新名片预览
function updatePreview() {
    // 姓名
    document.getElementById('cardName').textContent = cardData.name || '姓名';

    // 职位和公司
    const positionText = [];
    if (cardData.position) positionText.push(cardData.position);
    if (cardData.age) positionText.push(`Age: ${cardData.age}`);
    document.getElementById('cardPosition').textContent = positionText.join(' | ');

    document.getElementById('cardCompany').textContent = cardData.company || '';

    // 联系方式 - 有值才显示
    updateContactRow('contactPhone', 'cardPhone', cardData.phone);
    updateContactRow('contactEmail', 'cardEmail', cardData.email);
    updateContactRow('contactWechat', 'cardWechat', cardData.wechat);
    updateContactRow('contactQQ', 'cardQQ', cardData.qq);

    // 底部信息
    const detailsParts = [];
    if (cardData.industry) detailsParts.push(`Industry: ${cardData.industry}`);
    if (cardData.address) detailsParts.push(`Address: ${cardData.address}`);
    if (cardData.website) detailsParts.push(cardData.website);
    if (cardData.bio) detailsParts.push(cardData.bio);

    const cardDetails = document.getElementById('cardDetails');
    if (detailsParts.length > 0) {
        cardDetails.style.display = 'flex';
        cardDetails.innerHTML = detailsParts.map(text => `<p>${text}</p>`).join('');
    } else {
        cardDetails.style.display = 'none';
    }
}

// 更新联系行
function updateContactRow(rowId, valueId, value) {
    const row = document.getElementById(rowId);
    const valueEl = document.getElementById(valueId);
    if (value) {
        row.style.display = 'flex';
        valueEl.textContent = value;
    } else {
        row.style.display = 'none';
        valueEl.textContent = '';
    }
}

// 生成名片图片并下载
async function generateCardImage() {
    if (!cardData.name) {
        alert('请输入姓名 / Please enter your name');
        document.getElementById('name').focus();
        return;
    }

    // 禁用按钮，显示加载状态
    downloadBtn.textContent = '生成中... / Generating...';
    downloadBtn.disabled = true;

    try {
        // 先生成二维码
        await generateQRCode();

        // 等待DOM更新
        await new Promise(resolve => setTimeout(resolve, 100));

        // 使用 html2canvas 生成图片
        const canvas = await html2canvas(cardArea, {
            scale: 3,  // 高倍率保证清晰度
            backgroundColor: '#ffffff',
            useCORS: true,
            logging: false
        });

        // 下载图片
        const link = document.createElement('a');
        link.download = `${cardData.name || 'business-card'}.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();

        // 恢复按钮状态
        downloadBtn.textContent = '下载名片 / Download';
        downloadBtn.disabled = false;
    } catch (error) {
        console.error('生成图片失败:', error);
        alert('生成图片失败，请重试 / Failed to generate image');
        downloadBtn.textContent = '下载名片 / Download';
        downloadBtn.disabled = false;
    }
}

// 生成二维码
async function generateQRCode() {
    const qrcodeContainer = document.getElementById('qrcode');
    qrcodeContainer.innerHTML = '';

    // 构建名片展示页 URL，携带所有数据参数
    const baseUrl = window.location.href.split('#')[0];
    const cardPage = baseUrl.replace('index.html', 'card-view.html');
    
    const params = new URLSearchParams();
    if (cardData.name) params.set('name', cardData.name);
    if (cardData.age) params.set('age', cardData.age);
    if (cardData.company) params.set('company', cardData.company);
    if (cardData.position) params.set('position', cardData.position);
    if (cardData.phone) params.set('phone', cardData.phone);
    if (cardData.email) params.set('email', cardData.email);
    if (cardData.qq) params.set('qq', cardData.qq);
    if (cardData.wechat) params.set('wechat', cardData.wechat);
    if (cardData.industry) params.set('industry', cardData.industry);
    if (cardData.address) params.set('address', cardData.address);
    if (cardData.bio) params.set('bio', cardData.bio);
    if (cardData.website) params.set('website', cardData.website);
    // 注意：照片数据太大，不放入二维码，实际部署时需上传图片到服务器
    
    const cardUrl = `${cardPage}?${params.toString()}`;

    new QRCode(qrcodeContainer, {
        text: cardUrl,
        width: 70,
        height: 70,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M
    });

    // 等待二维码生成
    await new Promise(resolve => setTimeout(resolve, 200));
}

// 重置表单
function resetForm() {
    form.reset();

    // 重置数据
    Object.keys(cardData).forEach(key => {
        cardData[key] = '';
    });

    // 重置照片
    photoPreview.style.display = 'none';
    photoUpload.querySelector('.photo-placeholder').style.display = 'flex';

    // 重置名片预览
    document.getElementById('cardPhoto').style.display = 'none';
    document.getElementById('cardPhoto').src = '';

    // 清除二维码
    document.getElementById('qrcode').innerHTML = '';

    // 更新预览
    updatePreview();
}
