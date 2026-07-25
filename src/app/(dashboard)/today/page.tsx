import { TodayView } from "@/components/modules/review/today-view";
import { getTodayQueue } from "@/lib/queries/reviews";

export default async function TodayPage() {
  const queue = await getTodayQueue();

  const items = queue.map((item) => ({
    id: item.id,
    courseId: item.courseId,
    courseName: item.courseName,
    courseColor: item.courseColor,
    questionText: item.questionText,
    answerText: item.answerText,
  }));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Today</h1>
        <p className="text-sm text-muted-foreground">Your reviews, ranked and balanced across every course.</p>
      </div>
      <TodayView items={items} />
    </div>
  );
}
