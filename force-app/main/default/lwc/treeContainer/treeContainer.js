import { LightningElement, track } from 'lwc';

export default class TreeContainer extends LightningElement {
    @track treeData = [];

    connectedCallback() {
        this.initData();
    }

    initData() {
        const mockData = [
            {
                id: 'root-dev', name: 'dev', selected: false,
                children: [
                    { id: 'dev-1', name: 'java.pdf', selected: true },
                    { id: 'dev-2', name: 'ruby.pdf', selected: false }
                ]
            },
            {
                id: 'root-program', name: 'program files', selected: false,
                children: [{ id: 'prog-1', name: 'Adobe', selected: false }]
            },
            // Case 10 cấp độ
            this.generateDeepTree('deep-root', '10-Level System', 1, 10)
        ];
        this.treeData = mockData;

        console.log('Initial Tree State:', JSON.parse(JSON.stringify(this.treeData)));
        
    }

    // Hàm tạo 10 cấp độ tự động
    generateDeepTree(prefix, name, currentLevel, maxLevel) {
        let node = {
            id: `${prefix}-${currentLevel}`,
            name: currentLevel === 1 ? name : `Sub-level ${currentLevel}`,
            selected: false,
            children: []
        };

        if (currentLevel < maxLevel) {
            node.children.push(this.generateDeepTree(prefix, name, currentLevel + 1, maxLevel));
        }
        return node;
    }

    handleSelectionChange(event) {
        const { id, selected } = event.detail;
        // Deep clone để trigger @track
        let newData = JSON.parse(JSON.stringify(this.treeData));
        this.findAndUpdateNode(newData, id, selected);
        this.treeData = newData;
    }

    findAndUpdateNode(nodes, id, selected) {
        for (let node of nodes) {
            if (node.id === id) {
                node.selected = selected;
                // Nếu là folder, update tất cả con bên trong (Cascade)
                if (node.children) {
                    this.updateAllChildren(node.children, selected);
                }
                return true;
            }
            if (node.children && this.findAndUpdateNode(node.children, id, selected)) {
                return true;
            }
        }
        return false;
    }

    updateAllChildren(nodes, selected) {
        nodes.forEach(child => {
            child.selected = selected;
            if (child.children) {
                this.updateAllChildren(child.children, selected);
            }
        });
    }

    handleSelect() {
        console.log('Final Tree State:', JSON.parse(JSON.stringify(this.treeData)));
        alert('Đã lưu trạng thái cây (Xem Console)');
    }
}