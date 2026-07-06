package com.smartstudy.model;

import jakarta.persistence.*;

@Entity
public class ScheduleEntry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private Long userId;
    private String title;
    private String type;
    private String suggestedDay;
    private Integer recommendedHours;
    private Double priorityScore;

    public ScheduleEntry() {}
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getSuggestedDay() { return suggestedDay; }
    public void setSuggestedDay(String suggestedDay) { this.suggestedDay = suggestedDay; }
    public Integer getRecommendedHours() { return recommendedHours; }
    public void setRecommendedHours(Integer recommendedHours) { this.recommendedHours = recommendedHours; }
    public Double getPriorityScore() { return priorityScore; }
    public void setPriorityScore(Double priorityScore) { this.priorityScore = priorityScore; }
}
