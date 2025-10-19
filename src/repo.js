// 仓库详情页的交互逻辑

document.addEventListener('DOMContentLoaded', function () {
    // Star按钮功能
    const starBtn = document.querySelector('.star-btn');
    if (starBtn) {
        starBtn.addEventListener('click', function () {
            const icon = this.querySelector('i');
            const text = this.textContent.trim();
            
            if (text === 'Star') {
                this.innerHTML = '<i class="fas fa-star"></i> Unstar';
                this.style.backgroundColor = '#dbedff';
                this.style.borderColor = '#0366d6';
                this.style.color = '#0366d6';
            } else {
                this.innerHTML = '<i class="fas fa-star"></i> Star';
                this.style.backgroundColor = '#fffdef';
                this.style.borderColor = '#dca847';
                this.style.color = '#735c0f';
            }
        });
    }

    // Fork按钮功能
    const forkBtn = document.querySelector('.fork-btn');
    if (forkBtn) {
        forkBtn.addEventListener('click', function () {
            alert('Repository forked successfully!');
        });
    }

    // 文件列表交互
    const fileLinks = document.querySelectorAll('.file-link');
    fileLinks.forEach(link => {
        link.addEventListener('click', function (e) {
            e.preventDefault();
            const fileName = this.textContent.trim();
            alert(`Navigating to ${fileName}`);
        });
    });
});