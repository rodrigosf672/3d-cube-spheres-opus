import { render, screen } from '@testing-library/react';
import App from './App';

test('renders app title', () => {
  render(<App />);
  const titleElement = screen.getByText(/3D Cube with Moving Spheres/i);
  expect(titleElement).toBeInTheDocument();
});

test('renders Add Sphere section', () => {
  render(<App />);
  const addSphereElement = screen.getByText(/Add Sphere/i);
  expect(addSphereElement).toBeInTheDocument();
});

test('renders control buttons', () => {
  render(<App />);
  const toggleLabelsButton = screen.getByText(/Labels/i);
  expect(toggleLabelsButton).toBeInTheDocument();

  const resetCameraButton = screen.getByText(/Reset Camera/i);
  expect(resetCameraButton).toBeInTheDocument();

  const removeAllButton = screen.getByText(/Remove All Spheres/i);
  expect(removeAllButton).toBeInTheDocument();
});

test('renders movement keys section', () => {
  render(<App />);
  const movementKeysElement = screen.getByText(/Movement Keys/i);
  expect(movementKeysElement).toBeInTheDocument();
});

test('renders color legend section', () => {
  render(<App />);
  const colorLegendElement = screen.getByText(/Color Legend/i);
  expect(colorLegendElement).toBeInTheDocument();
});