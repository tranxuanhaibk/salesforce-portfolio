import { LightningElement, track, wire } from 'lwc';
import { subscribe, EnclosingTabId, unsubscribe } from 'lightning/platformWorkspaceApi';

export default class EmailEditorLWC extends LightningElement {
    @track recipientsList = [];
    @track subject = '';
    @track subject = '';
    @track body = '';
    @track filesList = [];
    @track isScheduleDisabled = true;
    @track scheduledDateTime = '2025-12-02T15:00';
    @track isModalOpen = false;
    @track subjectLen = 0;
    recipientError = false;
    toastMessages = [];
    showCustomToast = false;
    isPreviewEmail = false;
    @track treeData = [
            {
                id: 'dept-1', name: 'IT Department', selected: false,
                staffs: [
                    { id: 's1', name: 'James Wilson', email: 'james@example.com', selected: false },
                    { id: 's2', name: 'Robert Fox', email: 'robert@example.com', selected: false }
                ],
                children: [
                    { 
                        id: 'dept-1-1', name: 'Software Team', selected: false,
                        staffs: [
                            { id: 's5', name: 'Jenny Wilson', email: 'jenny@example.com', selected: false },
                            { id: 's6', name: 'Devon Lane', email: 'devon@example.com', selected: false }
                        ],
                        children: [
                            {
                                id: 'dept-1-1-1', name: 'Software Team 1111', selected: false,
                                staffs: [
                                    { id: 's778', name: 'Jennyss Wilson', email: 'jenny@example.com', selected: false },
                                    { id: 's778s', name: 'Devonsss Lane', email: 'devon@example.com', selected: false }
                                ]
                            },
                             {
                                id: 'dept-1-1-2', name: 'Software Team 222', selected: false,
                                staffs: [
                                    { id: 's778324', name: 'Jennyss Wilson', email: 'jenny@example.com', selected: false },
                                    { id: 's77348s', name: 'Devonsss Lane', email: 'devon@example.com', selected: false }
                                ]
                            }
                        ]
                    },
                    { 
                        id: 'dept-1-2', name: 'Quality Team', selected: false,
                        staffs: [
                            { id: 's7', name: 'ABC User 1', email: 'abc1@example.com', selected: false },
                            { id: 's8', name: 'ABC dsdsaUser 2', email: 'abc2@example.com', selected: false },
                            { id: 'ss7', name: 'ABC Uđáser 1', email: 'abc3@example.com', selected: false },
                            { id: 'ssdsdss8', name: 'ABC ádaUser 2', email: 'abc4@example.com', selected: false },
                            { id: 'sds7', name: 'ABC Useadsr 1', email: 'abc5@example.com', selected: false },
                            { id: 'sssss8', name: 'ABC Udâser 2', email: 'abc6@example.com', selected: false },
                            { id: 'sdsa7', name: 'ABC Usáder 1', email: 'abc7@example.com', selected: false },
                            { id: 'ssss8', name: 'ABC Usadsader 2', email: 'abc8@example.com', selected: false },
                            { id: 'sád7', name: 'ABC Uđáser 1', email: 'abc9@example.com', selected: false },
                            { id: 'sáda8', name: 'ABC ádsa 2', email: 'abc222@example.com', selected: false },    
                            { id: 'sads7', name: 'ABC ádsaUser 1', email: 'abcáda1@example.com', selected: false },
                            { id: 'ssdaasd8', name: 'ABC Usádaer 2', email: 'abc2đá@example.com', selected: false },
                            { id: 'ssa112d7', name: 'ABC User 1', email: 'abc1aáddas@example.com', selected: false },
                            { id: 'sád8', name: 'ABC đáUser 2', email: 'abc2@ádaexample.com', selected: false },
                            { id: 'ssad7', name: 'ABC User 1', email: 'abc1adadexample.com', selected: false },
                            { id: 'ssad8', name: 'ABC Usadser 2', email: 'abc2@example.com', selected: false },
                            { id: 'ssda7', name: 'ABC User 1', email: 'abc1@sdasexample.com', selected: false },
                            { id: 'ssds8', name: 'ABC Uadsdser 2', email: 'abc2@đáexđáample.com', selected: false },
                            { id: 'ssd7', name: 'ABC Usdáer 1', email: 'abc1@exádaample.com', selected: false },
                            { id: 'sds8', name: 'ABC Usadadssaser 2', email: 'abc2@exsdsdaample.com', selected: false },
                            { id: 'sdá7', name: 'ABC Usadaser 1', email: 'abc1@exampdále.com', selected: false },
                            { id: 'sdá8', name: 'ABC dsdsadsasaUser 2', email: 'abc2@exadámple.com', selected: false },
                            { id: 'sáds7', name: 'ABC Uđáser 1', email: 'abc3@exampadsle.com', selected: false },
                            { id: 'ssadss8', name: 'ABC ádaádádUser 2', email: 'abc4@exaadsmple.com', selected: false },
                            { id: 'sddás7', name: 'ABC Useadsr 1', email: 'abc5@exdáample.com', selected: false },
                            { id: 'ssáds8', name: 'ABC Udâádser 2', email: 'abc6@examadsple.com', selected: false },
                            { id: 'sdádsa7', name: 'ABC Usáder 1', email: 'abc7@examdáple.com', selected: false },
                            { id: 'ssads8', name: 'ABC Usadádsader 2', email: 'abc8@exadsample.com', selected: false },
                            { id: 'sáádd7', name: 'ABC Uđásdsaer 1', email: 'abc9@exampádle.com', selected: false },
                            { id: 'sádaad8', name: 'ABC ádsa 2', email: 'abc222@exampláde.com', selected: false },    
                            { id: 'sađáds7', name: 'ABC ádsaUser 1', email: 'abcáda1@eadsasxample.com', selected: false },
                            { id: 'ssdaas`1d8', name: 'ABC sdaUsádaer 2', email: 'abc2đá@đáexample.com', selected: false },
                            { id: 'ssadsad7', name: 'ABC User 1', email: 'abc1aáddas@exadsaample.com', selected: false },
                            { id: 'sádád8', name: 'ABC đáUser 2', email: 'abc2@ádaexamadasple.com', selected: false },
                            { id: 'ssaádd7', name: 'ABC User 1', email: 'abc1adadexamádsaple.com', selected: false },
                            { id: 'ssadád8', name: 'ABC Usadser 2', email: 'abc2@exaádample.com', selected: false },
                            { id: 'ssadadsda7', name: 'ABC User 1', email: 'abc1@sdassadaexample.com', selected: false },
                            { id: 'ssádds8', name: 'ABC Uadsdser 2', email: 'abc2@đáadssadexđáample.com', selected: false },
                            { id: 'ssádd7', name: 'ABC Usdáer 1', email: 'abc1@exáádsadaample.com', selected: false },
                            { id: 'sddás8', name: 'ABC Usadser 2', email: 'abc2@exsdsádadaampgle.com', selected: false },
                            { id: 'sađádfbfdgs7', name: 'ABC ádsaUser 1', email: 'abcáda1@eadsgasxample.com', selected: false },
                            { id: 'ssdgdfaasd8', name: 'ABC sdaUsádaer 2', email: 'abc2đá@đágexample.com', selected: false },
                            { id: 'ssadfgdsad7', name: 'ABC User 1', email: 'abc1aáddas@exgadsaample.com', selected: false },
                            { id: 'sáddfgád8', name: 'ABC đáUser 2', email: 'abc2@ádaexamgadasple.com', selected: false },
                            { id: 'ssaágdfdd7', name: 'ABC User 1', email: 'abc1adadexamágdsaple.com', selected: false },
                            { id: 'ssadfgdád8', name: 'ABC Usadser 2', email: 'abc2@exaádgample.com', selected: false },
                            { id: 'ssagfdadsda7', name: 'ABC User 1', email: 'abc1@sdassgadaexample.com', selected: false },
                            { id: 'ssádfds8', name: 'ABC Uadsdser 2', email: 'abc2@đáadfgsadexđáample.com', selected: false },
                            { id: 'ssádfd7', name: 'ABC Usdáer 1', email: 'abc1@exáádfgdfsadaample.com', selected: false },
                            { id: 'sddfs8', name: 'ABC Usadser 2', email: 'abc2@exsdsádadaample.com', selected: false },                                                
                        ]
                    }
                ]
            }
        ];

    @wire(EnclosingTabId) tabId;
    async handleTabSwitch() {
        console.log('handleTabSwitch');
        
        const result = await ConfirmDialog.open({
            size: 'small',
            description: 'Xác nhận rời khỏi trang',
            content: 'タブを切り替えると選択した内容は保存されません。よろしいですか？'
        });
        
        if (result) {
            this.clearData(); // Xóa data và để user đi
        } else {
            // Cố gắng giữ user ở lại (tùy thuộc vào cơ chế điều hướng)
        }
    }


    // Hàm xác định Icon dựa trên đuôi file
// Hàm xác định Icon dựa trên đuôi file
    getFileIcon(fileName) {
        const extension = fileName.split('.').pop().toLowerCase();
        const iconMap = {
            'pdf': 'doctype:pdf',
            'doc': 'doctype:word', 'docx': 'doctype:word',
            'xls': 'doctype:excel', 'xlsx': 'doctype:excel',
            'ppt': 'doctype:ppt', 'pptx': 'doctype:ppt',
            'png': 'doctype:image', 'jpg': 'doctype:image', 'jpeg': 'doctype:image',
            'zip': 'doctype:zip', 'rar': 'doctype:zip'
        };
        return iconMap[extension] || 'doctype:attachment';
    }

    // --- Xử lý File đính kèm ---
    handleFileChange(event) {
        const newSelectedFiles = Array.from(event.target.files);
        const MAX_SINGLE_SIZE = 2 * 1024 * 1024; // 2MB cho mỗi file (theo logic cũ của bạn)
        const MAX_TOTAL_SIZE = 2 * 1024 * 1024;  // TỔNG cộng không quá 2MB
        const MAX_FILE_COUNT = 10;
        const ALLOWED_TYPES = ['pdf', 'jpg', 'jpeg', 'png'];

        // 1. Tính tổng dung lượng hiện tại của các file hợp lệ (không lỗi) trong list
        let currentTotalSize = this.filesList
            .filter(f => !f.hasError)
            .reduce((sum, f) => sum + (f.rawFile ? f.rawFile.size : 0), 0);

        const newFiles = newSelectedFiles.map(file => {
            const fileId = Date.now() + file.name;
            const extension = file.name.split('.').pop().toLowerCase();
            
            // Kiểm tra từng điều kiện
            const isTypeError = !ALLOWED_TYPES.includes(extension);
            const isOverCount = (this.filesList.length + 1) > MAX_FILE_COUNT;
            
            // Kiểm tra xem cộng file này vào có quá 2MB tổng không
            const isTotalSizeError = (currentTotalSize + file.size) > MAX_TOTAL_SIZE;
            
            // Quyết định có lỗi hay không
            const isError = isTypeError || isOverCount || isTotalSizeError;

            let errorMessage = '';
            if (isTypeError) {
                errorMessage = 'PDF, JPG, PNG, JPEGthoi';
            } else if (isOverCount) {
                errorMessage = 'ko qua 10 file';
            } else if (isTotalSizeError) {
                errorMessage = 'qua 2mb';
            }

            if (!isError) {
                currentTotalSize += file.size; // Cộng dồn vào tổng để check file tiếp theo trong vòng lặp
                this.uploadFileMock(fileId);
            }

            return {
                id: fileId,
                name: file.name,
                iconName: this.getFileIcon(file.name),
                sizeFormatted: (file.size / 1024).toFixed(0) + 'KB',
                progress: 0,
                progressStyle: 'width: 0%',
                isUploading: !isError,
                hasError: isError,
                errorMessage: errorMessage,
                containerClass: isError ? 'file-item-container has-error' : 'file-item-container',
                closeIcon: isError ? 'utility:close' : 'utility:delete',
                showDownload: false,
                rawFile: file,
                s3Key: ''
            };
        });

        this.filesList = [...this.filesList, ...newFiles];
        event.target.value = null; 
    }

    uploadFileMock(fileId) {
        let interval = setInterval(() => {
            let isDone = false;
            this.filesList = this.filesList.map(f => {
                if (f.id === fileId) {
                    let newProgress = f.progress + Math.floor(Math.random() * 40);
                    if (newProgress >= 100) {
                        newProgress = 100;
                        isDone = true;
                        return { 
                            ...f, 
                            progress: newProgress, 
                            isUploading: false, 
                            showDownload: true, // Upload xong và không lỗi thì hiện nút download
                            progressStyle: `width: 100%; background: #2e844a;` 
                        };
                    }
                    return { ...f, progress: newProgress, progressStyle: `width: ${newProgress}%` };
                }
                return f;
            });
            if (isDone) clearInterval(interval);
        }, 500);
    }

    removeFile(event) {
        const id = event.target.dataset.id;
        this.filesList = this.filesList.filter(f => f.id !== id);
    }

    // --- Logic Form & Modal ---
    handleScheduleToggle(event) {
        this.isScheduleDisabled = !event.target.checked;
    }

    handleSubjectChange(event) {
        this.subject = event.target.value;
        this.subjectLen = this.subject.length;
    }

    handleBodyChange(event) {
        this.body = event.target.value;
        console.log('BODY', this.body);
        console.log('Body chuẩn bị gửi:', JSON.stringify(this.body));
        
    }

    openModal() {
        this.isModalOpen = true;
    }

    closeModal() {
        this.isModalOpen = false;
    }

    sendEmailAction() {
        console.log('Thông tin Email:', {
            recipients: this.recipients,
            subject: this.subject,
            body: this.body,
            files: this.filesList,
            scheduled: this.isScheduleDisabled ? 'Now' : this.scheduledDateTime
        });
        // Gọi Apex tại đây
    }

    handleSend() {
        // 1. Reset các trạng thái lỗi
        this.toastMessages = [];
        this.recipientError = false;
        let errors = [];

        console.log('đâsdadasdsa');
        

        // 2. Kiểm tra Recipients
        if (!this.recipientsList || this.recipientsList.length === 0) {
            this.recipientError = true;
            errors.push('Vui lòng chọn ít nhất 1 email người nhận.');
        }
console.log('đâsdadasdsa');
        // 3. Kiểm tra Subject (Lấy từ lightning-input)
        const subjectField = this.template.querySelector('.subject-input'); // Đảm bảo bạn có class này
        if (subjectField && !subjectField.value) {
            errors.push('Vui lòng điền tiêu đề (Subject).');
            subjectField.reportValidity(); // Hiện đường kẻ đỏ dưới input
        }
        console.log('đâsdadasdsa');

        // 4. Kiểm tra Body (Lấy từ lightning-textarea/rich-text)
        const bodyField = this.template.querySelector('.body-input');
        if (bodyField && !bodyField.value) {
            errors.push('Vui lòng điền nội dung email (Body).');
            bodyField.reportValidity();
        }
        console.log('đâsdadasdsa');

        // 5. Hiển thị Toast nếu có lỗi
        if (errors.length > 0) {
            this.showMultipleErrorsToast(errors);
            return; // Dừng việc gửi email
        }

        // Nếu không có lỗi, thực hiện logic gửi email
        //this.sendEmailAction();
        this.isPreviewEmail = true;
    }

    showMultipleErrorsToast(errors) {
        this.toastMessages = errors;
        this.showCustomToast = true;

        // Tự động đóng sau 5 giây vì có nhiều lỗi cần đọc hơn
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            this.closeToast();
        }, 5000);
    }

    closeToast() {
        this.showCustomToast = false;
    }

handleConfirmSelection(event) {
        // 1. Nhận danh sách đã được Modal xử lý logic gom nhóm/tách lẻ
        const selectedItems = event.detail.selectedItems;
        const selectedRecipients = event.detail.selectedRecipients;
        const treeData = event.detail.treeData;
        console.log('selectedRecipients ', selectedRecipients);
        console.log('selectedItems', selectedItems);
          console.log('treeData', treeData);


        this.treeData = treeData;

        if (selectedRecipients && selectedRecipients.length > 0) {
            // 2. Cập nhật danh sách hiển thị (mảng Object)
            // Modal đã đảm bảo không trùng lặp và đúng logic Group/Individual
            this.recipientsList = [...selectedRecipients];
            
            // 3. Xóa thông báo lỗi nếu có
            this.recipientError = false;
        } else {
            // Nếu không chọn ai, làm trống danh sách
            this.recipientsList = [];
        }

        // 4. Đóng Modal
        this.isModalOpen = false;
    }
}