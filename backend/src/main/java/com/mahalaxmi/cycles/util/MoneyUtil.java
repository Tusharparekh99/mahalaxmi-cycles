package com.mahalaxmi.cycles.util;

import java.math.BigDecimal;
import java.math.RoundingMode;

public final class MoneyUtil {
    private MoneyUtil() {}

    public static BigDecimal round(BigDecimal val) {
        if (val == null) return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        return val.setScale(2, RoundingMode.HALF_UP);
    }

    public static BigDecimal safeNonNeg(BigDecimal val) {
        if (val == null || val.compareTo(BigDecimal.ZERO) < 0) {
            return BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        }
        return round(val);
    }

    public static String cleanDigits(String raw) {
        return raw == null ? "" : raw.replaceAll("\\D", "");
    }

    public static String cleanText(String raw) {
        return raw == null ? "" : raw.trim();
    }
}
