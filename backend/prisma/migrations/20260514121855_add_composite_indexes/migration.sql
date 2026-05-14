-- CreateIndex
CREATE INDEX "ScreenEvent_eventId_action_idx" ON "ScreenEvent"("eventId", "action");

-- CreateIndex
CREATE INDEX "ScreenEvent_eventId_screenId_idx" ON "ScreenEvent"("eventId", "screenId");
