using Microsoft.AspNetCore.Components;

namespace Essens.Blazor.Organisms;

public sealed record EssensAccordionItem(string Label, RenderFragment Content);
