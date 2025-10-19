class DataLoader {
    constructor() {
        this.data = [];
        this.loadFromLocalStorage();
    }

    // 从localStorage加载数据（如果存在）
    loadFromLocalStorage() {
        const savedData = localStorage.getItem('githubCloneData');
        if (savedData) {
            try {
                this.data = JSON.parse(savedData);
                return true;
            } catch (e) {
                console.error('Error parsing saved data:', e);
            }
        }
        return false;
    }

    // 加载默认数据
    async loadDefaultData() {
        // 如果已经从localStorage加载了数据，则不需要重新加载默认数据
        if (this.data.length > 0) {
            return this.data;
        }
        
        try {
            // 先加载索引文件
            const indexPath = '/data/index.json';
            const response = await fetch(indexPath);
            if (!response.ok) {
                throw new Error(`Failed to load index from ${indexPath}`);
            }
            const repoPaths = await response.json();
            
            // 并行加载所有仓库数据
            const repoPromises = repoPaths.map(path => this.loadRepoData(path));
            const repos = await Promise.all(repoPromises);
            
            this.data = repos;
            return this.data;
        } catch (error) {
            console.error('Error loading repository data:', error);
            this.data = [];
            throw error;
        }
    }

    // 保存数据到localStorage
    saveToLocalStorage() {
        try {
            localStorage.setItem('githubCloneData', JSON.stringify(this.data));
        } catch (e) {
            console.error('Error saving data to localStorage:', e);
        }
    }

    async loadRepoData(filePath) {
        const response = await fetch(filePath);
        if (!response.ok) {
            throw new Error(`Failed to load data from ${filePath}`);
        }
        return await response.json();
    }

    // 更新仓库的star数量
    updateStarCount(repoId, newStarCount) {
        const repo = this.data.find(r => r.id === repoId);
        if (repo) {
            repo.stars = newStarCount;
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    // 更新仓库的fork数量
    updateForkCount(repoId, newForkCount) {
        const repo = this.data.find(r => r.id === repoId);
        if (repo) {
            repo.forks = newForkCount;
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    // 更新仓库描述
    updateDescription(repoId, newDescription) {
        const repo = this.data.find(r => r.id === repoId);
        if (repo) {
            repo.description = newDescription;
            this.saveToLocalStorage();
            return true;
        }
        return false;
    }

    // 获取所有仓库数据
    getAllRepos() {
        return this.data;
    }

    // 根据ID获取特定仓库
    getRepoById(id) {
        return this.data.find(repo => repo.id === id);
    }
}

// 导出实例
const dataLoader = new DataLoader();