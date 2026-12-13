import { LightningElement, track, api } from 'lwc';

export default class RecipientModal extends LightningElement {
    @track treeData = [];
    @track staffList = []; 
    @track selectedRecipients = [];
    @track isSelectAll = false;
    @track filteredOrgList = []; 
    @track displayedStaffList = [];
    
    isOrgSearching = false;
    isStaffSearching = false;

    // --- GETTERS ---
    get hasOrgResults() { return this.filteredOrgList.length > 0; }
    get hasStaffDisplay() { return this.displayedStaffList.length > 0; }
    get staffEmptyMessage() {
        if (this.isStaffSearching && this.displayedStaffList.length === 0) {
            return "Không tìm thấy kết quả nào phù hợp";
        }
        return "";
    }

    @api 
    set treeDataParent(value) {
        if (value) {
            this.treeData = JSON.parse(JSON.stringify(value));
            this.updateBadges();
            console.log('this.treeData child', this.treeData);
            this.syncParentData();
        }
    }

    get treeDataParent() {
        return this.treeData;
    }


    syncParentData() {
        if (!this.selectedRecipients || this.selectedRecipients.length === 0) return;

        // Tạo một Set chứa ID để tìm kiếm nhanh
        const selectedIds = new Set(this.selectedRecipients.map(item => item.id));
        console.log('selectedIds ', Array.from(selectedIds));
        const cleanTree = JSON.parse(JSON.stringify(this.treeData));

        // 1. Duyệt cây (treeData) để sync trạng thái Team
        this.treeData = this.processExpansion(cleanTree);

        console.log('this.treeData ', this.treeData);
        
        this.autoSelectStaffList(this.treeData);
        this.syncSelectAllCheckbox();
        
        // 2. Cập nhật mảng selectedRecipients bên trong Modal để hiển thị Badge ngay lập tức
        //this.selectedRecipients = [...this.initialSelectedRecipients];
    }

processExpansion(nodes) {
    if (!nodes) return [];

    return nodes.map(node => {
        let newNode = { ...node };

        // 1. Kiểm tra nhân viên của node hiện tại
        const hasSelectedStaff = newNode.staffs && newNode.staffs.some(s => s.selected);

        // 2. Đệ quy xử lý các node con
        let hasSelectedChild = false;
        let hasExpandedChild = false;

        if (newNode.children && newNode.children.length > 0) {
            newNode.children = this.processExpansion(newNode.children);
            
            // Kiểm tra xem có đứa con nào đang được chọn hoặc đang mở không
            hasSelectedChild = newNode.children.some(child => child.selected);
            hasExpandedChild = newNode.children.some(child => child.expanded);
        }

        // 3. QUYẾT ĐỊNH MỞ RỘNG (EXPANDED)
        // Chỉ cập nhật expanded, KHÔNG cập nhật selected ở đây
        if (hasSelectedChild || hasSelectedStaff || hasExpandedChild) {
            newNode.expanded = true;
        } else {
            newNode.expanded = !!node.expanded;
        }

        // KHÔNG ĐƯỢC CÓ DÒNG: newNode.selected = ... ở đây
        // Điều này giúp giữ nguyên trạng thái checkbox như ban đầu bạn mong muốn.

        return newNode;
    });
}
updateNodes(nodes, selectedIds) {
    if (!nodes) return [];

    return nodes.map(node => {
        let newNode = { ...node };

        // 1. Kiểm tra nhân viên
        let hasSelectedStaff = false;
        if (newNode.staffs && newNode.staffs.length > 0) {
            newNode.staffs = newNode.staffs.map(s => {
                const isSelected = selectedIds.has(s.id);
                if (isSelected) hasSelectedStaff = true;
                return { ...s, selected: isSelected };
            });
        }

        // 2. Đệ quy xử lý con
        let hasSelectedChild = false;
        let hasExpandedChild = false;
        if (newNode.children && newNode.children.length > 0) {
            newNode.children = this.updateNodes(newNode.children, selectedIds);
            hasSelectedChild = newNode.children.some(child => child.selected);
            hasExpandedChild = newNode.children.some(child => child.expanded);
        }

        // 3. Thiết lập trạng thái Selected
        const isCurrentNodeSelected = selectedIds.has(newNode.id);
        newNode.selected = isCurrentNodeSelected || hasSelectedStaff || hasSelectedChild;

        // 4. FIX LỖI EXPANDED:
        // Nếu chính node này được chọn (như Quality Team) 
        // HOẶC có con/staff bên trong được chọn -> BẮT BUỘC MỞ
        if (isCurrentNodeSelected || hasSelectedStaff || hasSelectedChild || hasExpandedChild) {
            newNode.expanded = true; 
        } else {
            newNode.expanded = !!node.expanded;
        }

        return newNode;
    });
}
autoSelectStaffList(nodes) {
    if (!nodes || nodes.length === 0) return;

    let initialStaffs = [];

    const collectSelectedNodesStaff = (treeNodes) => {
        for (let node of treeNodes) {
            // Kiểm tra nếu có bất kỳ nhân viên nào trong phòng này được chọn
            const hasSelectedStaff = node.staffs && node.staffs.some(s => s.selected);
            
            if (hasSelectedStaff) {
                // Thêm vào danh sách nguồn, dùng spread để tránh tham chiếu trực tiếp nếu cần
                initialStaffs = [...initialStaffs, ...node.staffs];
            }

            // Đệ quy tìm tiếp ở các nhánh con
            if (node.children && node.children.length > 0) {
                collectSelectedNodesStaff(node.children);
            }
        }
    };

    collectSelectedNodesStaff(nodes);

    // ĐỒNG BỘ CẢ HAI:
    this.staffList = [...initialStaffs]; 
    this.displayedStaffList = [...initialStaffs];
}

    // --- XỬ LÝ SEARCH ---
    handleOrgSearch(event) {
        const keyword = event.target.value.trim().toLowerCase();
        if (keyword) {
            this.isOrgSearching = true;
            let flatList = [];
            const flattenAndSearch = (nodes) => {
                nodes.forEach(node => {
                    if (node.name.toLowerCase().includes(keyword)) flatList.push(node);
                    if (node.children) flattenAndSearch(node.children);
                });
            };
            flattenAndSearch(this.treeData);
            this.filteredOrgList = flatList;
        } else {
            this.isOrgSearching = false;
            this.filteredOrgList = [];
        }
    }

    handleOrgSearchSelect(event) {
        const nodeId = event.target.dataset.id;
        const isChecked = event.target.checked;
        this.handleSelectionChange({ detail: { id: nodeId, selected: isChecked } });
        this.handleNodeSelect({ detail: { id: nodeId, selected: isChecked } });
    }

    handleStaffSearch(event) {
        const keyword = event.target.value.trim().toLowerCase();
        this.isStaffSearching = !!keyword;
        this.refreshStaffListUI();
    }

    // --- LOGIC CORE ---
    handleNodeSelect(event) {
        const nodeId = event.detail.id;
        const isSelected = event.detail.selected;
        
        if (nodeId) this.updateTreeRecursive(this.treeData, nodeId, isSelected);

        let combinedStaffs = [];
        const collectStaffs = (nodes) => {
            nodes.forEach(node => {
                if (node.selected && node.staffs) {
                    node.staffs.forEach(s => {
                        if (!combinedStaffs.some(exist => exist.id === s.id)) {
                            combinedStaffs.push({ ...s });
                        }
                    });
                }
                if (node.children) collectStaffs(node.children);
            });
        };
        collectStaffs(this.treeData);

        this.staffList = JSON.parse(JSON.stringify(combinedStaffs));
        this.refreshStaffListUI();
        this.updateBadges();

        console.log('this.staffList  ', this.staffList);
        
    }

    handleSelectionChange(event) {
        const { id, selected } = event.detail;
        this.updateTreeRecursive(this.treeData, id, selected);
        this.treeData = [...this.treeData];
        this.updateBadges();
    }

    handleStaffCheckboxChange(event) {
        const staffId = event.target.dataset.id;
        const isChecked = event.target.checked;
        this.staffList = this.staffList.map(s => s.id === staffId ? { ...s, selected: isChecked } : s);
        this.syncStaffToTree(this.treeData, staffId, isChecked);
        this.refreshStaffListUI();
        this.updateBadges();
    }

    handleSelectAllStaff(event) {
        const isChecked = event.target.checked;
        this.isSelectAll = isChecked;
        const displayedIds = this.displayedStaffList.map(s => s.id);
        
        this.staffList = this.staffList.map(s => {
            if (displayedIds.includes(s.id)) {
                this.syncStaffToTree(this.treeData, s.id, isChecked);
                return { ...s, selected: isChecked };
            }
            return s;
        });
        this.refreshStaffListUI();
        this.updateBadges();
    }

    // --- LOGIC GOM NHÓM BADGE (YÊU CẦU MỚI) ---
updateBadges() {
    let finalBadges = [];

    const checkAndAggregate = (node) => {
        const hasStaff = node.staffs && node.staffs.length > 0;
        const hasChildren = node.children && node.children.length > 0;
        
        let childrenData = [];
        let allChildrenSelectedAndAggregated = true;
        let hasAnySelection = false;

        // 1. Xử lý nhân viên tại node này
        let selectedStaffs = [];
        if (hasStaff) {
            node.staffs.forEach(s => {
                if (s.selected) {
                    selectedStaffs.push({ id: s.id, name: s.name, email: s.email, isNode: false });
                    hasAnySelection = true;
                } else {
                    allChildrenSelectedAndAggregated = false; 
                }
            });
        }

        // 2. Xử lý các Group con (人事部 I, II...)
        if (hasChildren) {
            node.children.forEach(child => {
                const result = checkAndAggregate(child);
                // Nếu bất kỳ con nào chưa chọn hết hoặc không gom được, cha cũng không thể gom
                if (!result.aggregated) allChildrenAggregated = false; 
                if (result.hasSelection) hasAnySelection = true;
                childrenData.push(...result.data);
            });
        }

        // ĐIỀU KIỆN GOM NHÓM: 
        // Nếu chọn hết sạch Staff VÀ chọn hết sạch Group con VÀ có ít nhất 1 người được chọn
        const isEveryThingSelected = allChildrenSelectedAndAggregated && (hasStaff || hasChildren) && hasAnySelection;

        if (isEveryThingSelected) {
            return { 
                aggregated: true, 
                hasSelection: true,
                data: [{ id: node.id, name: node.name, isNode: true }] 
            };
        } else {
            // Nếu không đủ điều kiện gom (ví dụ uncheck 1 người), trả về danh sách lẻ
            return { 
                aggregated: false, 
                hasSelection: hasAnySelection,
                data: [...selectedStaffs, ...childrenData] 
            };
        }
    };

    this.treeData.forEach(root => {
        const res = checkAndAggregate(root);
        finalBadges.push(...res.data);
    });

    this.selectedRecipients = finalBadges;
}

    // --- HELPERS ---
    refreshStaffListUI() {
        const searchInput = this.template.querySelector('lightning-input[type="search"]');
        const keyword = searchInput ? searchInput.value.toLowerCase() : '';

        if (!this.isStaffSearching) {
            this.displayedStaffList = [...this.staffList];
        } else {
            this.displayedStaffList = this.staffList.filter(s => s.name.toLowerCase().includes(keyword));
        }
        this.syncSelectAllCheckbox();
    }

    syncSelectAllCheckbox() {
        console.log('this.displayedStaffList ', this.displayedStaffList);
        
        this.isSelectAll = this.displayedStaffList.length > 0 && this.displayedStaffList.every(s => s.selected);
    }

    updateTreeRecursive(nodes, id, selected) {
        for (let node of nodes) {
            if (node.id === id) {
                node.selected = selected;
                if (node.children) this.cascadeAllChildren(node.children, selected);
                return true;
            }
            if (node.children && this.updateTreeRecursive(node.children, id, selected)) return true;
        }
    }

    cascadeAllChildren(nodes, selected) {
        nodes.forEach(n => {
            n.selected = selected;
            if (n.children) this.cascadeAllChildren(n.children, selected);
        });
    }

    syncStaffToTree(nodes, staffId, selected) {
        for (let n of nodes) {
            if (n.staffs) {
                let s = n.staffs.find(i => i.id === staffId);
                if (s) { s.selected = selected; return true; }
            }
            if (n.children && this.syncStaffToTree(n.children, staffId, selected)) return true;
        }
    }

    handleRemoveBadge(event) {
        const id = event.target.dataset.id;
        const badge = this.selectedRecipients.find(b => b.id === id);

        if (badge && badge.isNode) {
            // Xóa Badge Nhóm: Uncheck toàn bộ node và staff thuộc node đó trên Tree
            const uncheckFullNode = (nodes, targetId) => {
                for (let n of nodes) {
                    if (n.id === targetId) {
                        n.selected = false;
                        if (n.staffs) n.staffs.forEach(s => s.selected = false);
                        if (n.children) this.cascadeAndUncheckStaff(n.children);
                        return true;
                    }
                    if (n.children && uncheckFullNode(n.children, targetId)) return true;
                }
            };
            uncheckFullNode(this.treeData, id);
        } else {
            // Xóa Badge Cá nhân: Chỉ uncheck 1 staff
            this.syncStaffToTree(this.treeData, id, false);
        }

        this.treeData = [...this.treeData];
        // Đồng bộ lại danh sách staff bên phải
        this.handleNodeSelect({ detail: { id: '', selected: false } });
    }

    cascadeAndUncheckStaff(nodes) {
        nodes.forEach(n => {
            n.selected = false;
            if (n.staffs) n.staffs.forEach(s => s.selected = false);
            if (n.children) this.cascadeAndUncheckStaff(n.children);
        });
    }

    handleCloseModal() {
        const closeEvent = new CustomEvent('close');
        this.dispatchEvent(closeEvent);
    }

//     confirmSelection() {
//     let finalRecipients = [];

//     const processNode = (node) => {
//         // Kiểm tra xem tất cả staff trong node này có đang được chọn lẻ không
//         const isAllStaffSelected = node.staffs && node.staffs.length > 0 && 
//                                    node.staffs.every(s => s.selected);

         
//         console.log('node.staffs ', node.staffs);
//         console.log('isAllStaffSelected ', isAllStaffSelected);

//         // Cập nhật trạng thái selected của node nếu toàn bộ staff được chọn (Trường hợp 2)
//         if (isAllStaffSelected) {
//             node.selected = true;
//         }

//         // Trường hợp 1: Nếu Team/Dept được chọn (hoặc vừa được tự động gom nhóm ở trên)
//         if (node.selected) {
//             finalRecipients.push({
//                 type: "group",
//                 id: node.id, // Giữ id/name đồng nhất với selectedRecipients để sync
//                 name: node.name,
//                 isGroup: true,
//                 members: (node.staffs || []).map(s => ({
//                     user_id: s.id,
//                     name: s.name,
//                     email: s.email,
//                     department: node.name
//                 }))
//             });
//         } 
//         else {
//             if (node.staffs) {
//                 node.staffs.forEach(s => {
//                     if (s.selected) {
//                         finalRecipients.push({
//                             type: "individual",
//                             id: s.id, // Dùng id thay cho user_id để đồng bộ
//                             name: s.name,
//                             email: s.email,
//                             isGroup: false,
//                             department: node.name,
//                             parentId: node.id // Lưu lại parentId để dễ xử lý logic
//                         });
//                     }
//                 });
//             }
//         }

//         if (node.children) {
//             node.children.forEach(child => processNode(child));
//         }
//     };

//         console.log('this.treeData', this.treeData);

//     this.treeData.forEach(root => processNode(root));

//     console.log('đasadasda', this.selectedRecipients);

//     // Gửi data đã qua xử lý gom nhóm về cho Parent
//     this.dispatchEvent(new CustomEvent('confirm', {
//         detail: { 
//             selectedItems: finalRecipients,
//             selectedRecipients: this.selectedRecipients
//         }
//     }));
// }

confirmSelection() {
    let finalRecipients = [];

const processNode = (node) => {
    // 1. Kiểm tra staff của chính node đó
    const hasStaff = node.staffs && node.staffs.length > 0;
    const allStaffSelected = hasStaff ? node.staffs.every(s => s.selected) : true;
    const selectedStaffsInNode = (node.staffs || []).filter(s => s.selected);

    // 2. Đệ quy kiểm tra các con (Bottom-up)
    const hasChildren = node.children && node.children.length > 0;
    let allChildrenAggregated = true;
    let collectedItems = []; // Chứa dữ liệu lẻ nếu không gom nhóm được

    if (hasChildren) {
        node.children.forEach(child => {
            const result = processNode(child); // Đệ quy
            if (!result.aggregated) {
                allChildrenAggregated = false;
            }
            collectedItems.push(...result.data);
        });
    }

    // 3. Quyết định Gom nhóm (Logic chuẩn theo updateBadges)
    // Điều kiện: Tất cả staff của mình chọn hết AND tất cả con của mình chọn hết AND node không rỗng
    if (allStaffSelected && allChildrenAggregated && (hasStaff || hasChildren)) {
        // TRƯỜNG HỢP: GOM THÀNH GROUP
        return { 
            aggregated: true, 
            data: [{
                type: "group",
                id: node.id,
                name: node.name,
                isGroup: true,
                // Members bao gồm tất cả staff của node này và các staff/members từ các con đã gom
                members: [
                    ...selectedStaffsInNode.map(s => ({
                        user_id: s.id,
                        name: s.name,
                        email: s.email,
                        department: node.name
                    })),
                    ...this.getAllStaffUnderNode(node.children) // Hàm phụ lấy toàn bộ nhân viên cấp dưới
                ]
            }] 
        };
    } else {
        // TRƯỜNG HỢP: KHÔNG GOM NHÓM - Trả về danh sách cá nhân lẻ và các group nhỏ hơn đã gom bên dưới
        let individualStaff = selectedStaffsInNode.map(s => ({
            type: "individual",
            id: s.id,
            name: s.name,
            email: s.email,
            isGroup: false,
            department: node.name,
            parentId: node.id
        }));

        return { 
            aggregated: false, 
            data: [...individualStaff, ...collectedItems] 
        };
    }
};

// Thực thi
this.treeData.forEach(root => {
    const res = processNode(root);
    finalRecipients.push(...res.data);
});

    this.dispatchEvent(new CustomEvent('confirm', {
        detail: {
            treeData: this.treeData,
            selectedItems: finalRecipients,
            selectedRecipients: this.selectedRecipients
        }
    }));
}

getAllStaffUnderNode(children) {
    let list = [];
    if (!children) return list;
    children.forEach(child => {
        // Lấy staff tại node hiện tại
        if (child.staffs) {
            child.staffs.forEach(s => {
                if (s.selected) {
                    list.push({
                        user_id: s.id,
                        name: s.name,
                        email: s.email,
                        department: child.name
                    });
                }
            });
        }
        // Đệ quy lấy tiếp con của node này
        if (child.children) {
            list.push(...this.getAllStaffUnderNode(child.children));
        }
    });
    return list;
}
}