// 当前选中用于编辑的仓库ID
let currentEditRepoId = null;

// 等待DOM加载完成
document.addEventListener('DOMContentLoaded', async function () {
    try {
        // 加载数据
        await dataLoader.loadDefaultData();
        renderRepositories();
        setupEventListeners();
        updateCounters();
    } catch (error) {
        console.error('Error loading application:', error);
        document.getElementById('repositoriesContainer').innerHTML = '<p>Error loading repositories. Please try again later.</p>';
    }
});

// 设置事件监听器
function setupEventListeners() {
    // 搜索框事件
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('input', filterRepositories);
    }

    // 类型过滤器事件
    const typeFilter = document.getElementById('typeFilter');
    if (typeFilter) {
        typeFilter.addEventListener('change', filterRepositories);
    }

    // 语言过滤器事件
    const languageFilter = document.getElementById('languageFilter');
    if (languageFilter) {
        languageFilter.addEventListener('change', filterRepositories);
    }

    // 排序按钮事件
    const sortButton = document.getElementById('sortButton');
    if (sortButton) {
        sortButton.addEventListener('click', sortRepositories);
    }

    // 编辑表单提交事件
    const editForm = document.getElementById('editForm');
    if (editForm) {
        editForm.addEventListener('submit', saveRepositoryChanges);
    }

    // 模态框关闭按钮事件
    const closeBtn = document.querySelector('.close');
    if (closeBtn) {
        closeBtn.addEventListener('click', closeModal);
    }

    // 点击模态框外部关闭
    const modal = document.getElementById('editModal');
    if (modal) {
        modal.addEventListener('click', function(e) {
            if (e.target === modal) {
                closeModal();
            }
        });
    }
}

// 渲染仓库列表
function renderRepositories(repos = null) {
    const repositoriesContainer = document.getElementById('repositoriesContainer');
    const repoData = repos || dataLoader.getAllRepos();
    
    if (!repositoriesContainer) return;
    
    repositoriesContainer.innerHTML = '';
    
    if (repoData.length === 0) {
        repositoriesContainer.innerHTML = '<p>No repositories found.</p>';
        return;
    }
    
    repoData.forEach(repo => {
        const repoElement = document.createElement('div');
        repoElement.className = 'repo-card';
        repoElement.innerHTML = `
            <div class="repo-header">
                <a href="views/repository.html?id=${repo.id}" class="repo-name">${repo.fullName}</a>
                <button class="edit-btn" data-repo-id="${repo.id}">
                    <i class="fas fa-pencil-alt"></i>
                </button>
            </div>
            <p class="repo-description">${repo.description || 'No description provided.'}</p>
            <div class="repo-stats">
                <span class="language">${repo.language}</span>
                <span class="stat-item">
                    <i class="fas fa-star"></i> ${formatNumber(repo.stars)}
                </span>
                <span class="stat-item">
                    <i class="fas fa-code-branch"></i> ${formatNumber(repo.forks)}
                </span>
                <span class="stat-item">
                    <i class="fas fa-exclamation-circle"></i> ${repo.issues}
                </span>
                <span class="updated">Updated ${timeAgo(new Date(repo.updatedAt))}</span>
            </div>
        `;
        repositoriesContainer.appendChild(repoElement);
    });
    
    // 更新计数器
    updateCounters();
}

// 更新计数器
function updateCounters() {
    const repos = dataLoader.getAllRepos();
    
    // 更新仓库计数器
    const repoCounter = document.getElementById('repoCounter');
    if (repoCounter) {
        repoCounter.textContent = repos.length;
    }
    
    // 更新stars计数器（所有仓库的stars总和）
    const starsCounter = document.getElementById('starsCounter');
    if (starsCounter) {
        const totalStars = repos.reduce((total, repo) => total + repo.stars, 0);
        starsCounter.textContent = formatNumber(totalStars);
    }
}

// 过滤仓库列表
function filterRepositories() {
    const searchInput = document.getElementById('searchInput');
    const typeFilter = document.getElementById('typeFilter');
    const languageFilter = document.getElementById('languageFilter');
    
    if (!searchInput || !typeFilter || !languageFilter) return;
    
    const searchTerm = searchInput.value.toLowerCase();
    const typeValue = typeFilter.value;
    const languageValue = languageFilter.value;
    
    const filteredRepos = dataLoader.getAllRepos().filter(repo => {
        const matchesSearch = repo.name.toLowerCase().includes(searchTerm) || 
                             repo.description.toLowerCase().includes(searchTerm) ||
                             repo.fullName.toLowerCase().includes(searchTerm);
        const matchesType = typeValue === 'all' || repo.type === typeValue;
        const matchesLanguage = languageValue === 'all' || repo.language.toLowerCase() === languageValue.toLowerCase();
        
        return matchesSearch && matchesType && matchesLanguage;
    });
    
    renderRepositories(filteredRepos);
}

// 排序仓库列表
function sortRepositories() {
    const repos = [...dataLoader.getAllRepos()];
    repos.sort((a, b) => b.stars - a.stars); // 按star数量降序排列
    renderRepositories(repos);
}

// 格式化数字显示（例如：1000 -> 1k）
function formatNumber(num) {
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

// 计算时间差并格式化显示
function timeAgo(date) {
    const now = new Date();
    const seconds = Math.floor((now - date) / 1000);
    
    let interval = Math.floor(seconds / 31536000);
    if (interval > 1) return interval + ' years ago';
    if (interval === 1) return '1 year ago';
    
    interval = Math.floor(seconds / 2592000);
    if (interval > 1) return interval + ' months ago';
    if (interval === 1) return '1 month ago';
    
    interval = Math.floor(seconds / 86400);
    if (interval > 1) return interval + ' days ago';
    if (interval === 1) return '1 day ago';
    
    interval = Math.floor(seconds / 3600);
    if (interval > 1) return interval + ' hours ago';
    if (interval === 1) return '1 hour ago';
    
    interval = Math.floor(seconds / 60);
    if (interval > 1) return interval + ' minutes ago';
    if (interval === 1) return '1 minute ago';
    
    return Math.floor(seconds) + ' seconds ago';
}

// 打开编辑模态框
function openEditModal(repoId) {
    const repo = dataLoader.getRepoById(repoId);
    if (!repo) return;
    
    currentEditRepoId = repoId;
    
    document.getElementById('editRepoId').value = repoId;
    document.getElementById('editDescription').value = repo.description || '';
    document.getElementById('editStars').value = repo.stars;
    document.getElementById('editForks').value = repo.forks;
    
    document.getElementById('editModal').style.display = 'block';
}

// 关闭编辑模态框
function closeModal() {
    document.getElementById('editModal').style.display = 'none';
    currentEditRepoId = null;
}

// 保存仓库更改
function saveRepositoryChanges(e) {
    e.preventDefault();
    
    const repoId = parseInt(document.getElementById('editRepoId').value);
    const description = document.getElementById('editDescription').value;
    const stars = parseInt(document.getElementById('editStars').value);
    const forks = parseInt(document.getElementById('editForks').value);
    
    // 更新数据
    dataLoader.updateDescription(repoId, description);
    dataLoader.updateStarCount(repoId, stars);
    dataLoader.updateForkCount(repoId, forks);
    
    // 重新渲染仓库列表
    renderRepositories();
    
    // 关闭模态框
    closeModal();
}

// 使用事件委托处理编辑按钮点击
document.addEventListener('click', function(e) {
    if (e.target.closest('.edit-btn')) {
        const repoId = parseInt(e.target.closest('.edit-btn').getAttribute('data-repo-id'));
        openEditModal(repoId);
    }
});