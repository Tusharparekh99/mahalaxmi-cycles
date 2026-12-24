package com.mahalaxmi.cycles.enums;

public enum PaymentMethod {
    Cash,
    UPI,
    BankTransfer("Bank Transfer"),
    Cheque,
    Other;

    private final String label;

    PaymentMethod() {
        this.label = name();
    }

    PaymentMethod(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }

    public static String normalize(String input) {
        if (input == null || input.isBlank()) return "Cash";
        for (PaymentMethod pm : values()) {
            if (pm.label.equalsIgnoreCase(input.trim()) || pm.name().equalsIgnoreCase(input.trim())) {
                return pm.label;
            }
        }
        return "Other";
    }
}
