import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface MissionCostSummaryProps {
  totalHours: number
  totalCost: number
  budget?: number
  marginPercentage?: number
}

export default function MissionCostSummary({
  totalHours,
  totalCost,
  budget,
  marginPercentage = 0,
}: MissionCostSummaryProps) {
  const provisionalCost = totalCost
  const marginAmount = (provisionalCost * marginPercentage) / 100
  const totalWithMargin = provisionalCost + marginAmount

  const budgetStatus = budget
    ? totalCost > budget
      ? 'text-red-600'
      : 'text-green-600'
    : 'text-gray-600'

  const budgetLabel = budget
    ? totalCost > budget
      ? 'Over Budget'
      : 'Within Budget'
    : 'No Budget Set'

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cost Summary</CardTitle>
        <CardDescription>Real-time project costs</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Total Hours</p>
            <p className="text-2xl font-bold">{totalHours.toFixed(1)}h</p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Base Cost</p>
            <p className="text-2xl font-bold">${totalCost.toFixed(2)}</p>
          </div>
        </div>

        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between">
            <span className="text-sm text-muted-foreground">Margin ({marginPercentage}%)</span>
            <span className="text-sm font-medium">${marginAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between border-t pt-2">
            <span className="font-semibold">Total with Margin</span>
            <span className="text-lg font-bold">${totalWithMargin.toFixed(2)}</span>
          </div>
        </div>

        {budget && (
          <div className="border-t pt-4 space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">Budget</span>
              <span className="text-sm font-medium">${budget.toLocaleString()}</span>
            </div>
            <div className={`flex justify-between font-semibold ${budgetStatus}`}>
              <span>{budgetLabel}</span>
              <span>${Math.abs(budget - totalCost).toFixed(2)}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
