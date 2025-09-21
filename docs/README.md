# Component Documentation

This directory contains comprehensive documentation for all reusable components in the LitLinkX project.

## Documentation Standards

All components should be documented using the standardized template found in [`component-template.md`](./component-template.md).

## Quick Reference

### Core Components
- [CyberpunkButton](./components/cyberpunk-button.md) - Primary action button with neon effects
- *[Add more components as they're documented]*

### Documentation Template
Use the [Component Template](./component-template.md) when creating documentation for new components.

## Writing Guidelines

### 1. **Purpose-Driven Documentation**
Focus on *why* and *when* to use the component, not just *how*.

### 2. **Real-World Examples** 
Include practical usage examples from actual application scenarios.

### 3. **Accessibility First**
Document accessibility features prominently, including ARIA attributes and keyboard support.

### 4. **Edge Cases Matter**
Cover common failure scenarios and error handling.

### 5. **Testing Integration**
Include test examples to encourage proper testing practices.

## Documentation Checklist

When documenting a component, ensure you've covered:

- [ ] Clear purpose and use cases
- [ ] Complete props/API reference
- [ ] Multiple usage examples (basic → advanced)
- [ ] Accessibility considerations
- [ ] Browser support matrix
- [ ] Performance implications
- [ ] Testing examples
- [ ] Edge cases and error handling
- [ ] Migration notes (if applicable)
- [ ] Related components

## Contributing

### Adding New Documentation
1. Copy the template: `cp component-template.md components/your-component.md`
2. Fill in all sections completely
3. Add real code examples from the actual component
4. Test all examples to ensure they work
5. Add component to this README

### Updating Existing Documentation
1. Keep documentation in sync with component changes
2. Update examples when APIs change
3. Add new edge cases as they're discovered
4. Update browser support as needed

## Tools & Resources

### Development Tools
- **Storybook**: Component development and testing
- **Testing Library**: Accessibility and behavior testing
- **axe-core**: Automated accessibility testing

### External Resources
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [React TypeScript Cheatsheet](https://react-typescript-cheatsheet.netlify.app/)

---

*Documentation is living code - keep it updated, tested, and useful.* ⚡