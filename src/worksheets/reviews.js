import { request } from "./api";

export const decisions = {
  comment: "Mentor feedback",
  approved: "Approved",
  revise: "Changes requested",
  updated: "Updated since review",
};
export const sendReview = (data) =>
  request("/api/worksheets?learning=1", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
