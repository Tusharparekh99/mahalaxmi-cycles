package com.mahalaxmi.cycles.enums;

public enum RepairStatus {
    RECEIVED("Received"),
    INSPECTION_PENDING("Inspection Pending"),
    DIAGNOSIS_COMPLETED("Diagnosis Completed"),
    ESTIMATE_PENDING("Estimate Pending"),
    CUSTOMER_APPROVAL_PENDING("Customer Approval Pending"),
    REPAIR_IN_PROGRESS("Repair In Progress"),
    WAITING_FOR_SPARE_PARTS("Waiting for Spare Parts"),
    REPAIR_COMPLETED("Repair Completed"),
    READY_FOR_DELIVERY("Ready for Delivery"),
    DELIVERED("Delivered"),
    CANCELLED("Cancelled");

    private final String label;

    RepairStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static RepairStatus fromLabel(String value) {
        if (value == null) return RECEIVED;
        for (RepairStatus status : values()) {
            if (status.label.equalsIgnoreCase(value.trim()) || status.name().equalsIgnoreCase(value.trim())) {
                return status;
            }
        }
        throw new IllegalArgumentException("Invalid repair status: " + value);
    }
}
