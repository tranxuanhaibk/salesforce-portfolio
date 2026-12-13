global class SocialSSORegHandler implements Auth.RegistrationHandler {
    private static final String ORG_SUFFIX = '.haitran.org';

    // 1. Cho phép tạo user nếu thỏa mãn điều kiện
    global boolean canCreateUser(Auth.UserData data) {
        // Cho phép tất cả, hoặc bạn có thể filter chỉ cho phép email doanh nghiệp:
        // if(data.email != null && data.email.endsWith('@company.com')) return true;
        return data.email != null; 
    }

    // 2. Xử lý khi User đăng nhập lần đầu tiên thông qua Social Login
    global User createUser(Id portalId, Auth.UserData data) {
        if(!canCreateUser(data)) {
            return null;
        }
        
        // BƯỚC QUAN TRỌNG: Kiểm tra xem hệ thống đã có User dùng Email này chưa
        List<User> existingUsers = [SELECT Id, Username, Email, IsActive FROM User WHERE Email = :data.email AND IsActive = true LIMIT 1];
        if(!existingUsers.isEmpty()) {
            // Nếu tìm thấy User đã tồn tại, trả về luôn để Salesforce tự động Link tài khoản xã hội với User này
            return existingUsers[0];
        }

        // Nếu CHƯA CÓ User, tiến hành phân luồng tạo mới
        if(data.attributeMap.containsKey('sfdc_networkid')) {
            // ---- PHÂN LUỒNG: EXPERIENCE CLOUD (COMMUNITY) USER ----
            
            // Tìm một Account có sẵn trong hệ thống để gắn Contact vào (Thay 'Acme' bằng tên Account thật của bạn)
            List<Account> accounts = [SELECT Id FROM Account WHERE Name = 'Cổng Khách Hàng' LIMIT 1];
            if(accounts.isEmpty()) {
                throw new Auth.DiscoveryCustomErrorException('Không tìm thấy Account phù hợp để chỉ định cho Contact mới.');
            }
            
            Contact c = new Contact();
            c.AccountId = accounts[0].Id;
            c.Email = data.email;
            c.FirstName = data.firstName;
            c.LastName = String.isNotBlank(data.lastName) ? data.lastName : 'User'; // Đảm bảo không bị trống LastName
            insert(c);

            User u = new User();
            // Hãy đảm bảo Profile này tồn tại trong Org của bạn
            Profile p = [SELECT Id FROM Profile WHERE Name = 'Customer Community User' LIMIT 1]; 
            
            // Generate Username độc nhất (Ví dụ: email + đuôi sandbox hoặc chuỗi ngẫu nhiên nếu cần)
            u.Username = data.email + '.community'; 
            u.Email = data.email;
            u.LastName = c.LastName;
            u.FirstName = c.FirstName;
            u.Alias = generateAlias(data.username);
            u.LanguageLocaleKey = 'en_US';
            u.LocaleSidKey = 'en_US';
            u.EmailEncodingKey = 'UTF-8';
            u.TimeZoneSidKey = 'Asia/Singapore'; // Cấu hình TimeZone phù hợp với tệp user của bạn
            u.ProfileId = p.Id;
            u.ContactId = c.Id;
            return u;
            
        } else {
            // ---- PHÂN LUỒNG: INTERNAL USER (NHÂN VIÊN) ----
            User u = new User();
            Profile p = [SELECT Id FROM Profile WHERE Name = 'Standard Platform User' LIMIT 1];
            
            u.Username = data.email + ORG_SUFFIX; // Đối với Internal, có thể dùng trực tiếp Email làm Username nếu chưa bị ai chiếm
            u.Email = data.email;
            u.LastName = String.isNotBlank(data.lastName) ? data.lastName : 'User';
            u.FirstName = data.firstName;
            u.Alias = generateAlias(data.username);
            u.LanguageLocaleKey = 'en_US';
            u.LocaleSidKey = 'en_US';
            u.EmailEncodingKey = 'UTF-8';
            u.TimeZoneSidKey = 'Asia/Singapore';
            u.ProfileId = p.Id;
            return u;
        }
    }

    // 3. Đồng bộ lại thông tin khi User đăng nhập từ lần thứ 2 trở đi
    global void updateUser(Id userId, Id portalId, Auth.UserData data) {
        User u = [SELECT Id, FirstName, LastName, Email FROM User WHERE Id = :userId];
        
        // Chỉ cập nhật nếu có sự thay đổi dữ liệu từ phía Social Identity Provider
        boolean isChanged = false;
        if(data.email != u.Email) { u.Email = data.email; isChanged = true; }
        if(data.lastName != u.LastName && String.isNotBlank(data.lastName)) { u.LastName = data.lastName; isChanged = true; }
        if(data.firstName != u.FirstName) { u.FirstName = data.firstName; isChanged = true; }
        
        if(isChanged) {
            update u;
        }
    }
    
    // Hàm phụ trợ tạo Alias không quá 8 ký tự theo chuẩn Salesforce
    private String generateAlias(String username) {
        String alias = String.isNotBlank(username) ? username : 'guest';
        if(alias.length() > 8) {
            alias = alias.substring(0, 8);
        }
        return alias;
    }
}