
package com.urbancare.dto;

public class AdminSettingsDto {

    private String websiteName;

    private String supportEmail;

    private String supportPhone;

    private boolean bookings;

    private boolean customers;

    private boolean professionals;

    private boolean updates;

    // Default Constructor
    public AdminSettingsDto() {
    }

    // Getters and Setters

    public String getWebsiteName() {
        return websiteName;
    }

    public void setWebsiteName(String websiteName) {
        this.websiteName = websiteName;
    }

    public String getSupportEmail() {
        return supportEmail;
    }

    public void setSupportEmail(String supportEmail) {
        this.supportEmail = supportEmail;
    }

    public String getSupportPhone() {
        return supportPhone;
    }

    public void setSupportPhone(String supportPhone) {
        this.supportPhone = supportPhone;
    }

    public boolean isBookings() {
        return bookings;
    }

    public void setBookings(boolean bookings) {
        this.bookings = bookings;
    }

    public boolean isCustomers() {
        return customers;
    }

    public void setCustomers(boolean customers) {
        this.customers = customers;
    }

    public boolean isProfessionals() {
        return professionals;
    }

    public void setProfessionals(boolean professionals) {
        this.professionals = professionals;
    }

    public boolean isUpdates() {
        return updates;
    }

    public void setUpdates(boolean updates) {
        this.updates = updates;
    }
}
