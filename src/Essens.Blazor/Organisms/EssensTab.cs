using Microsoft.AspNetCore.Components;

namespace Essens.Blazor.Organisms;

public sealed record EssensTab(string Label, RenderFragment Content);
