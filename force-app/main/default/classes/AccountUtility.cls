public class AccountUtility {
    public static void viewAnnualRevenue() {
        // Tạo list chứa kết quả truy vấn
        List<Account> accountsList = [SELECT Name, AnnualRevenue FROM Account];
        
        // Vòng lặp để duyệt qua từng account
        for (Account acc : accountsList) {
            // Nối chuỗi theo đúng định dạng yêu cầu
            String acctRev = acc.Name + ' : ' + acc.AnnualRevenue;
            
            // In ra debug log
            System.debug(acctRev);
        }
    }
}