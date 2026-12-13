import { LightningElement, api } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

export default class EmailPreview extends LightningElement {
    @api selectedItems = []; // Nhận từ finalRecipients của Modal

    handleBack() {
        // Gửi event để quay lại màn hình soạn thảo/chọn người nhận
        this.dispatchEvent(new CustomEvent('back'));
    }

    handleSend() {
        // Logic gửi email thực tế ở đây (gọi Apex...)
        const toast = new ShowToastEvent({
            title: 'Success',
            message: 'Email has been sent to ' + this.selectedItems.length + ' recipients.',
            variant: 'success',
        });
        this.dispatchEvent(toast);
    }
}