import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import NotFoundImage from '../images/404-illustration.svg';
import NotFoundImageDark from '../images/404-illustration-dark.svg';

function   PageNotFound() {
  return (
    <div className="flex h-screen overflow-hidden justify-center items-center bg-white dark:bg-gray-900">
      {/* Sidebar */}
      {/* Content area */}
      <div className="relative flex flex-col flex-1 overflow-y-auto overflow-x-hidden bg-white dark:bg-gray-900 ">
        {/*  Site header */}
      
        <main className="grow">
          <div className="px-4 sm:px-6 lg:px-8 py-2 w-full max-w-[106rem] mx-auto">
            <div className="max-w-2xl m-auto mt-5">
              <div className="text-center px-4">
                <div className="inline-flex mb-8">
                  <img className="dark:hidden" src={NotFoundImage} width="176" height="176" alt="404 illustration" />
                  <img className="hidden dark:block" src={NotFoundImageDark} width="176" height="176" alt="404 illustration dark" />
                </div>
                <div className="mb-6">Hmm...this page doesn’t exist. Try searching for something else!</div>
                <Link to="/" className="btn bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-800 dark:hover:bg-white">
                  Back To Dashboard
                </Link>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default PageNotFound;