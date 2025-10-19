// 从URL参数中获取仓库ID和分支名称
function getRepoParamsFromUrl() {
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');
    const branch = urlParams.get('branch');
    return {
        id: id ? parseInt(id) : null,
        branch: branch || null
    };
}

// 更新URL参数
function updateUrlParams(repoId, branchName) {
    const url = new URL(window.location);
    url.searchParams.set('id', repoId);
    if (branchName) {
        url.searchParams.set('branch', branchName);
    } else {
        url.searchParams.delete('branch');
    }
    window.history.replaceState({}, '', url);
}

// 加载并显示仓库详情
async function loadRepoDetails() {
    const { id: repoId, branch: branchName } = getRepoParamsFromUrl();
    if (!repoId) {
        document.body.innerHTML = '<h1>Repository not found</h1><p><a href="../index.html">Back to home</a></p>';
        return;
    }

    try {
        // 确保数据已加载
        if (dataLoader.getAllRepos().length === 0) {
            await dataLoader.loadDefaultData();
        }

        const repo = dataLoader.getRepoById(repoId);
        if (!repo) {
            document.body.innerHTML = '<h1>Repository not found</h1><p><a href="../index.html">Back to home</a></p>';
            return;
        }

        // 确定要显示的分支
        const branchToDisplay = branchName || (repo.branches && repo.branches.find(b => b.isDefault)?.name) || 'master';

        // 更新页面内容
        updatePageContent(repo);
        renderFileList(repo.files);
        renderBranchSelector(repo, branchToDisplay);
        setupBranchSelectorEvents(repo);
    } catch (error) {
        console.error('Error loading repository details:', error);
        document.body.innerHTML = '<h1>Error loading repository</h1><p><a href="../index.html">Back to home</a></p>';
    }
}

// 更新页面内容
function updatePageContent(repo) {
    // 更新页面标题
    document.title = `${repo.fullName} - GitHub Clone`;
    
    // 更新面包屑
    const breadcrumb = document.querySelector('.breadcrumb');
    if (breadcrumb) {
        breadcrumb.innerHTML = `
            <a href="../index.html">Home</a>
            <span>/</span>
            <a href="profile.html">${repo.owner.login}</a>
            <span>/</span>
            <strong>${repo.name}</strong>
        `;
    }
    
    // 更新仓库标题
    const repoTitle = document.querySelector('.repo-title');
    if (repoTitle) {
        repoTitle.innerHTML = `
            <img src="${repo.owner.avatarUrl}" alt="Owner avatar" class="avatar-small">
            <h1>${repo.owner.login} / ${repo.name}</h1>
        `;
    }
    
    // 更新统计信息
    const repoStats = document.querySelector('.stats-list');
    if (repoStats) {
        repoStats.innerHTML = `
            <li class="stat-item">
                <i class="fas fa-star"></i> 
                <span class="stat-value" id="starCount">${formatNumber(repo.stars)}</span>
            </li>
            <li class="stat-item">
                <i class="fas fa-code-branch"></i> 
                <span class="stat-value" id="forkCount">${formatNumber(repo.forks)}</span>
            </li>
            <li class="stat-item">
                <i class="fas fa-exclamation-circle"></i> 
                <span class="stat-value" id="issueCount">${repo.issues}</span>
            </li>
        `;
    }
}

// 渲染文件列表
function renderFileList(files) {
    const fileListElement = document.querySelector('.file-list');
    if (!fileListElement) return;
    
    let fileListHTML = `
        <table>
            <thead>
                <tr>
                    <th>Name</th>
                    <th>Message</th>
                    <th>Age</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    if (files && files.length > 0) {
        files.forEach(file => {
            const iconClass = file.type === 'dir' ? 'fas fa-folder' : 'fas fa-file';
            fileListHTML += `
                <tr>
                    <td>
                        <a href="file.html?path=${file.path}" class="file-link" data-path="${file.path}">
                            <i class="${iconClass}"></i>
                            ${file.name}
                        </a>
                    </td>
                    <td>Initial commit</td>
                    <td>2 days ago</td>
                </tr>
            `;
        });
    } else {
        fileListHTML += `
            <tr>
                <td colspan="3">No files found</td>
            </tr>
        `;
    }
    
    fileListHTML += `
            </tbody>
        </table>
    `;
    
    fileListElement.innerHTML = fileListHTML;
    
    // 为文件链接添加事件监听器
    document.querySelectorAll('.file-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const path = this.getAttribute('data-path');
            alert(`In a real implementation, this would navigate to: ${path}`);
        });
    });
}

// 渲染分支选择器
function renderBranchSelector(repo, currentBranch) {
    const currentBranchElement = document.getElementById('currentBranch');
    if (currentBranchElement) {
        currentBranchElement.textContent = currentBranch;
    }
    
    const branchListElement = document.getElementById('branchList');
    if (!branchListElement) return;
    
    if (!repo.branches || repo.branches.length === 0) {
        branchListElement.innerHTML = '<div class="branch-item">No branches available</div>';
        return;
    }
    
    branchListElement.innerHTML = '';
    repo.branches.forEach(branch => {
        const branchElement = document.createElement('div');
        branchElement.className = `branch-item ${branch.name === currentBranch ? 'active' : ''}`;
        branchElement.innerHTML = `
            <i class="fas fa-code-branch"></i>
            ${branch.name}
            ${branch.isDefault ? '<span class="default-badge">default</span>' : ''}
        `;
        branchElement.dataset.branch = branch.name;
        branchListElement.appendChild(branchElement);
    });
}

// 设置分支选择器事件
function setupBranchSelectorEvents(repo) {
    const branchSelector = document.getElementById('branchSelector');
    const branchDropdown = document.getElementById('branchDropdown');
    const branchSearch = document.getElementById('branchSearch');
    
    if (!branchSelector || !branchDropdown) return;
    
    // 点击分支选择器显示/隐藏下拉菜单
    branchSelector.addEventListener('click', function(e) {
        e.stopPropagation();
        branchDropdown.classList.toggle('show');
    });
    
    // 点击页面其他地方隐藏下拉菜单
    document.addEventListener('click', function(e) {
        if (!branchSelector.contains(e.target)) {
            branchDropdown.classList.remove('show');
        }
    });
    
    // 分支搜索功能
    if (branchSearch) {
        branchSearch.addEventListener('input', function() {
            const searchTerm = this.value.toLowerCase();
            const branchItems = document.querySelectorAll('.branch-item');
            branchItems.forEach(item => {
                const branchName = item.dataset.branch.toLowerCase();
                if (branchName.includes(searchTerm)) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    }
    
    // 点击分支项切换分支
    document.querySelectorAll('.branch-item').forEach(item => {
        item.addEventListener('click', function() {
            const branchName = this.dataset.branch;
            updateUrlParams(repo.id, branchName);
            loadRepoDetails(); // 重新加载页面内容
        });
    });
}

// 格式化数字显示（例如：1000 -> 1k）
function formatNumber(num) {
    if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

// 页面加载完成后执行
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
        loadRepoDetails();
    });
} else {
    // DOM已经加载完成
    loadRepoDetails();
}

// Star按钮功能 - 使用事件委托
document.addEventListener('click', function(e) {
    if (e.target.closest('.star-btn')) {
        e.preventDefault();
        const starBtn = e.target.closest('.star-btn');
        const { id: repoId } = getRepoParamsFromUrl();
        
        if (!repoId) return;
        
        // 确保数据已加载
        if (dataLoader.getAllRepos().length === 0) {
            dataLoader.loadDefaultData();
        }
        
        const repo = dataLoader.getRepoById(repoId);
        if (!repo) return;
        
        const starCountElement = document.getElementById('starCount');
        let currentStars = repo.stars;
        
        if (starBtn.textContent.trim() === 'Star') {
            // Star操作
            starBtn.innerHTML = '<i class="fas fa-star"></i> Unstar';
            starBtn.style.backgroundColor = '#dbedff';
            starBtn.style.borderColor = '#0366d6';
            starBtn.style.color = '#0366d6';
            currentStars++;
        } else {
            // Unstar操作
            starBtn.innerHTML = '<i class="fas fa-star"></i> Star';
            starBtn.style.backgroundColor = '#fffdef';
            starBtn.style.borderColor = '#dca847';
            starBtn.style.color = '#735c0f';
            currentStars--;
        }
        
        // 更新显示的star数量
        if (starCountElement) {
            starCountElement.textContent = formatNumber(currentStars);
        }
        
        // 更新数据模型
        dataLoader.updateStarCount(repoId, currentStars);
    }
});

// Fork按钮功能 - 使用事件委托
document.addEventListener('click', function(e) {
    if (e.target.closest('.fork-btn')) {
        e.preventDefault();
        const forkBtn = e.target.closest('.fork-btn');
        const { id: repoId } = getRepoParamsFromUrl();
        
        if (!repoId) return;
        
        // 确保数据已加载
        if (dataLoader.getAllRepos().length === 0) {
            dataLoader.loadDefaultData();
        }
        
        const repo = dataLoader.getRepoById(repoId);
        if (!repo) return;
        
        const forkCountElement = document.getElementById('forkCount');
        let currentForks = repo.forks;
        currentForks++;
        
        // 更新显示的fork数量
        if (forkCountElement) {
            forkCountElement.textContent = formatNumber(currentForks);
        }
        
        // 更新数据模型
        dataLoader.updateForkCount(repoId, currentForks);
        
        alert('Repository forked successfully!');
    }
});