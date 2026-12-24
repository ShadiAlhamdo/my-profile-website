import React from "react";
import "@testing-library/jest-dom";
import { render, screen, within, fireEvent } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import App from "../../App";
import request from "../../utils/request";

jest.mock("../../utils/request", () => ({
  get: jest.fn(),
}));

function openPage(path, user) {
  window.history.replaceState({}, "", path);
  const store = configureStore({
    reducer: {
      auth: () => ({ user }),
      project: () => ({ projects: [], projectsCount: 0 }),
      category: () => ({ categories: [], categoriesCount: 0 }),
      user: () => ({ usersCount: 0 }),
      message: () => ({ messagesCount: 0 }),
      cvFile: () => ({ cvUrl: null }),
    },
  });
  return render(<Provider store={store}><App /></Provider>);
}

beforeEach(() => {
  request.get.mockImplementation(async (url) => ({
    data: url.endsWith("/count") ? { count: 0 } : url === "/api/cv" ? { cvUrl: null } : [],
  }));
  localStorage.clear();
  window.scrollTo = jest.fn();
  Element.prototype.scrollIntoView = jest.fn();
});

test.each([
  ["/admin", ".admin-main"],
  ["/admin", ".admin-sidebar"],
  ["/admin/projects-tabel", ".tabel-wrapper"],
])("admin can open the real project form from %s (%s)", async (path, selector) => {
  const {container} = openPage(path, {isAdmin: true, token: "test-token"});
  const link = within(container.querySelector(selector)).getByRole("link", {name: "Create Project"});
  expect(link).toHaveAttribute("href", "/admin/create-project");
  fireEvent.click(link);
  expect(await screen.findByRole("heading", {name: "Create New Project"})).toBeInTheDocument();
  expect(window.location.pathname).toBe("/admin/create-project");
  expect(screen.getByRole("button", {name: "Create Project"})).toBeInTheDocument();
});

test("signed-out visitor cannot open the project creation page", async () => {
  openPage("/admin/create-project", null);
  expect(await screen.findByRole("heading", {name: "Sign in"})).toBeInTheDocument();
  expect(window.location.pathname).toBe("/admin/login");
  expect(screen.queryByRole("link", {name: "Create Project"})).not.toBeInTheDocument();
  expect(screen.queryByRole("heading", {name: "Create New Project"})).not.toBeInTheDocument();
});
