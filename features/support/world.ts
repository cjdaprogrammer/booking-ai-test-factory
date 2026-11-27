import { World, setWorldConstructor, IWorldOptions } from "@cucumber/cucumber";
import { Browser, BrowserContext, Page } from "@playwright/test";

export class BookingWorld extends World {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  bookingId?: number;
  apiStatus?: number;
  constructor(options: IWorldOptions) { super(options); }
}
setWorldConstructor(BookingWorld);