// Native :active can arrive only at the end of a touch gesture. Show the
// pressed style from contact until release or cancellation, without changing clicks.
function clearTouchFeedback(event) {
  event.currentTarget.removeAttribute("data-touch-pressed");
}

export const touchFeedback = {
  onPointerDown(event) {
    if (event.pointerType === "touch") {
      event.currentTarget.setAttribute("data-touch-pressed", "");
    }
  },
  onPointerUp: clearTouchFeedback,
  onPointerCancel: clearTouchFeedback,
  onLostPointerCapture: clearTouchFeedback,
};
