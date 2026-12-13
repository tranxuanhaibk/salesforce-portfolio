import { LightningElement, api } from 'lwc';

export default class TreeItem extends LightningElement {
    @api item;
    @api isExpanded = false; // Có thể để mặc định là true nếu muốn mở hết 10 cấp


    connectedCallback() {
        console.log('item ', this.item);

    }

    get hasChildren() {
        return this.item.children && this.item.children.length > 0;
    }

    get toggleSymbol() {
        return this.isExpanded ? '−' : '+'; // Dùng ký tự toán học cho cân đối
    }

    handleToggle(event) {
        event.stopPropagation();
        this.isExpanded = !this.isExpanded;
    }
    

    // handleInputClick(event) {
    //     this.dispatchEvent(new CustomEvent('nodeselect', {
    //         detail: { id: this.item.id, name: this.item.name },
    //         bubbles: true,
    //         composed: true
    //     }));
    // }

// Gộp cả việc thay đổi trạng thái cây và hiển thị Staff List vào 1 lần click
handleInputChange(event) {
    const isChecked = event.target.checked;
    const nodeId = this.item.id;

    // 1. Gửi sự kiện cập nhật trạng thái tích chọn trên cây (để cha xử lý chọn/bỏ chọn các cấp con)
    this.dispatchEvent(new CustomEvent('childchange', {
        detail: { id: nodeId, selected: isChecked },
        bubbles: true,
        composed: true
    }));

    // 2. Gửi sự kiện để cha biết cần push/remove nhân viên nào trong Staff List
    this.dispatchEvent(new CustomEvent('nodeselect', {
        detail: { 
            id: nodeId, 
            name: this.item.name,
            selected: isChecked 
        },
        bubbles: true,
        composed: true
    }));
}

    // Đảm bảo sự kiện từ cấp con truyền thẳng lên Modal cha
    handleChildChange(event) {
        this.dispatchEvent(new CustomEvent('childchange', { detail: event.detail }));
    }
    
    handleChildNodeSelect(event) {
        this.dispatchEvent(new CustomEvent('nodeselect', { detail: event.detail }));
    }
}