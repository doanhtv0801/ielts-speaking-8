import { auth } from "@/auth";
import { getUserVocabulary } from "@/lib/data/vocabulary";
import { VocabularyCard } from "@/components/vocabulary/vocabulary-card";
import { Card, CardContent } from "@/components/ui/card";

export default async function VocabularyPage() {
  const session = await auth();
  const items = await getUserVocabulary(session!.user!.id!);

  const active = items.filter((i) => i.isActive).length;
  const passive = items.length - active;

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Vocabulary Bank</h1>
        <p className="text-muted-foreground">Saved from your Band 8 upgrades. Use a phrase 3–5 times in speaking to make it active.</p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card className="py-4"><CardContent className="px-4"><p className="text-2xl font-semibold">{items.length}</p><p className="text-xs text-muted-foreground">Total saved</p></CardContent></Card>
        <Card className="py-4"><CardContent className="px-4"><p className="text-2xl font-semibold text-status-good">{active}</p><p className="text-xs text-muted-foreground">Active vocabulary</p></CardContent></Card>
        <Card className="py-4"><CardContent className="px-4"><p className="text-2xl font-semibold text-muted-foreground">{passive}</p><p className="text-xs text-muted-foreground">Passive vocabulary</p></CardContent></Card>
      </div>

      {items.length === 0 ? (
        <Card>
          <CardContent className="text-sm text-muted-foreground">
            Nothing saved yet — after a practice attempt, tap any Band 8 expression and choose &quot;Save to Vocabulary&quot;.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {items.map((item) => (
            <VocabularyCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
