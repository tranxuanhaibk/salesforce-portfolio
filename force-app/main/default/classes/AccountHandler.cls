public class AccountHandler {
    public static void insertAccount(Integer value) {
        // Tạo một danh sách để chứa các tài khoản
        List<Account> addAccounts = new List<Account>();
        
        Integer counter = 1;
        
        // Sử dụng vòng lặp while để thêm N tài khoản vào danh sách
        while (counter <= value) {
            Account acc = new Account();
            acc.Name = 'Acme Inc ' + counter;
            acc.AccountNumber = 'A000' + counter;
            
            addAccounts.add(acc);
            
            // Tăng biến đếm
            counter = counter + 1;
        }
        
        // Chèn tất cả các bản ghi vào database cùng một lúc
        insert addAccounts;
    }
}