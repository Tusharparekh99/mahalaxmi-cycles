package com.mahalaxmi.cycles.entity;

import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.math.BigDecimal;
import java.time.Instant;

@Document(collection = "inventoryTransactions")
public class InventoryTransaction {
    @Id
    private String id;
    private String date;
    @Indexed
    private String productId;
    private String productName;
    private String type;
    private BigDecimal prevQty;
    private BigDecimal delta;
    private BigDecimal newQty;
    private String ref;
    private String user;
    private String remarks;
    @CreatedDate
    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getDate() { return date; }
    public void setDate(String date) { this.date = date; }
    public String getProductId() { return productId; }
    public void setProductId(String productId) { this.productId = productId; }
    public String getProductName() { return productName; }
    public void setProductName(String productName) { this.productName = productName; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public BigDecimal getPrevQty() { return prevQty; }
    public void setPrevQty(BigDecimal prevQty) { this.prevQty = prevQty; }
    public BigDecimal getDelta() { return delta; }
    public void setDelta(BigDecimal delta) { this.delta = delta; }
    public BigDecimal getNewQty() { return newQty; }
    public void setNewQty(BigDecimal newQty) { this.newQty = newQty; }
    public String getRef() { return ref; }
    public void setRef(String ref) { this.ref = ref; }
    public String getUser() { return user; }
    public void setUser(String user) { this.user = user; }
    public String getRemarks() { return remarks; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
