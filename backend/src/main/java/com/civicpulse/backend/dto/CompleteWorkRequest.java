package com.civicpulse.backend.dto;

public class CompleteWorkRequest {
    private String completionComment;
    private String completionImages;

    public CompleteWorkRequest() {
    }

    public CompleteWorkRequest(String completionComment, String completionImages) {
        this.completionComment = completionComment;
        this.completionImages = completionImages;
    }

    public String getCompletionComment() {
        return completionComment;
    }

    public void setCompletionComment(String completionComment) {
        this.completionComment = completionComment;
    }

    public String getCompletionImages() {
        return completionImages;
    }

    public void setCompletionImages(String completionImages) {
        this.completionImages = completionImages;
    }
}
