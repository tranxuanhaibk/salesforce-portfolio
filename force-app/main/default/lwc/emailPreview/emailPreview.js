import { LightningElement, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class EmailPreview extends LightningElement {
    @api selectedItems = ['nguyen van a, nguyen van b']; // Nhận từ finalRecipients của Modal
    @api subject = '';
    @api body = '';
    @api recipients;

    handleBack() {
        // Gửi event để quay lại màn hình soạn thảo/chọn người nhận
        this.dispatchEvent(new CustomEvent('back'));
    }

    handleSend() {
        // Logic gửi email thực tế ở đây (gọi Apex...)
        console.log('asdadad', JSON.stringify(this.body));
        const toast = new ShowToastEvent({
            title: 'Success',
            message: 'Email has been sent to ' + this.selectedItems.length + ' recipients.',
            variant: 'success',
        });
        this.dispatchEvent(toast);
    }

    get formattedSelectedItems() {
    return this.selectedItems.map((item, index) => {
        return {
            ...item,
            // Thêm một thuộc tính boolean để kiểm tra dấu phẩy
            showComma: index < this.selectedItems.length - 1
        };
    });
}
}