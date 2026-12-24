package com.mahalaxmi.cycles.dto.request;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public class RepairUpdateRequest {
    @NotBlank(message = "Repair status is required")
    private String status;
    private String expectedDelivery;
    private String diagnosis;
    private String workDetails;
    @DecimalMin("0.00")
    private BigDecimal inspectionCharges = BigDecimal.ZERO;
    @DecimalMin("0.00")
    private BigDecimal labourCharges = BigDecimal.ZERO;
    @DecimalMin("0.00")
    private BigDecimal additionalCharges = BigDecimal.ZERO;
    @DecimalMin("0.00")
    private BigDecimal discount = BigDecimal.ZERO;
    private String repairNotes;

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getExpectedDelivery() { return expectedDelivery; }
    public void setExpectedDelivery(String expectedDelivery) { this.expectedDelivery = expectedDelivery; }
    public String getDiagnosis() { return diagnosis; }
    public void setDiagnosis(String diagnosis) { this.diagnosis = diagnosis; }
    public String getWorkDetails() { return workDetails; }
    public void setWorkDetails(String workDetails) { this.workDetails = workDetails; }
    public BigDecimal getInspectionCharges() { return inspectionCharges; }
    public void setInspectionCharges(BigDecimal inspectionCharges) { this.inspectionCharges = inspectionCharges; }
    public BigDecimal getLabourCharges() { return labourCharges; }
    public void setLabourCharges(BigDecimal labourCharges) { this.labourCharges = labourCharges; }
    public BigDecimal getAdditionalCharges() { return additionalCharges; }
    public void setAdditionalCharges(BigDecimal additionalCharges) { this.additionalCharges = additionalCharges; }
    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal discount) { this.discount = discount; }
    public String getRepairNotes() { return repairNotes; }
    public void setRepairNotes(String repairNotes) { this.repairNotes = repairNotes; }
}
