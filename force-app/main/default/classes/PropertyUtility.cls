public class PropertyUtility {
    public static void newListedProperties() {
        // Truy vấn danh sách properties được liệt kê trong 30 ngày qua
        // Sử dụng Broker__r.Email__c để truy cập email từ object cha
        List<Property__c> newPropList = [SELECT Name, Broker__r.Email__c, Days_On_Market__c 
                                         FROM Property__c 
                                         WHERE Date_Listed__c = LAST_N_DAYS:30];
        
        // Vòng lặp để duyệt qua danh sách
        for (Property__c prop : newPropList) {
            // Concatenate chuỗi theo định dạng yêu cầu
            String propEmail = prop.Name + ' : ' + prop.Broker__r.Email__c;
            
            // In ra debug log
            System.debug(propEmail);
        }
    }
}