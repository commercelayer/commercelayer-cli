# @commercelayer/cli-plugin-orders

Commerce Layer CLI Orders plugin

[![oclif](https://img.shields.io/badge/cli-oclif-brightgreen.svg)](https://oclif.io)
[![Version](https://img.shields.io/npm/v/@commercelayer/cli-plugin-orders.svg)](https://npmjs.org/package/@commercelayer/cli-plugin-orders)
[![Downloads/week](https://img.shields.io/npm/dw/@commercelayer/cli-plugin-orders.svg)](https://npmjs.org/package/@commercelayer/cli-plugin-orders)
[![License](https://img.shields.io/npm/l/@commercelayer/cli-plugin-orders.svg)](https://github.com/commercelayer/cli-plugin-orders/blob/master/package.json)

<!-- toc -->

* [Usage](#usage)
* [Commands](#commands)
<!-- tocstop -->
## Usage
<!-- usage -->

```sh-session
commercelayer COMMAND

commercelayer [COMMAND] (--help | -h) for detailed information about plugin commands.
```
<!-- usagestop -->
To install as a Commerce Layer CLI plugin run the following command:

```sh-session
$ commercelayer plugins:install orders
```

## Commands
<!-- commands -->

* [`commercelayer orders ID`](#commercelayer-orders-id)
* [`commercelayer orders:add_tags ID`](#commercelayer-ordersadd_tags-id)
* [`commercelayer orders:approve ID`](#commercelayer-ordersapprove-id)
* [`commercelayer orders:approve_and_capture ID`](#commercelayer-ordersapprove_and_capture-id)
* [`commercelayer orders:archive ID`](#commercelayer-ordersarchive-id)
* [`commercelayer orders:authorization_amount_cents ID`](#commercelayer-ordersauthorization_amount_cents-id)
* [`commercelayer orders:authorize ID`](#commercelayer-ordersauthorize-id)
* [`commercelayer orders:billing_address_clone_id ID`](#commercelayer-ordersbilling_address_clone_id-id)
* [`commercelayer orders:billing_address_same_as_shipping ID`](#commercelayer-ordersbilling_address_same_as_shipping-id)
* [`commercelayer orders:cancel ID`](#commercelayer-orderscancel-id)
* [`commercelayer orders:capture ID`](#commercelayer-orderscapture-id)
* [`commercelayer orders:commit_invoice ID`](#commercelayer-orderscommit_invoice-id)
* [`commercelayer orders:create_subscriptions ID`](#commercelayer-orderscreate_subscriptions-id)
* [`commercelayer orders:customer_payment_source_id ID`](#commercelayer-orderscustomer_payment_source_id-id)
* [`commercelayer orders:fix_payment_source ID`](#commercelayer-ordersfix_payment_source-id)
* [`commercelayer orders:fulfill ID`](#commercelayer-ordersfulfill-id)
* [`commercelayer orders:nullify_payment_source ID`](#commercelayer-ordersnullify_payment_source-id)
* [`commercelayer orders:pending ID`](#commercelayer-orderspending-id)
* [`commercelayer orders:place ID`](#commercelayer-ordersplace-id)
* [`commercelayer orders:placeable ID`](#commercelayer-ordersplaceable-id)
* [`commercelayer orders:refresh ID`](#commercelayer-ordersrefresh-id)
* [`commercelayer orders:refresh_prices ID`](#commercelayer-ordersrefresh_prices-id)
* [`commercelayer orders:refund ID`](#commercelayer-ordersrefund-id)
* [`commercelayer orders:refund_invoice ID`](#commercelayer-ordersrefund_invoice-id)
* [`commercelayer orders:remove_tags ID`](#commercelayer-ordersremove_tags-id)
* [`commercelayer orders:reset_circuit ID`](#commercelayer-ordersreset_circuit-id)
* [`commercelayer orders:save_billing_address_to_customer_address_book ID`](#commercelayer-orderssave_billing_address_to_customer_address_book-id)
* [`commercelayer orders:save_payment_source_to_customer_wallet ID`](#commercelayer-orderssave_payment_source_to_customer_wallet-id)
* [`commercelayer orders:save_shipping_address_to_customer_address_book ID`](#commercelayer-orderssave_shipping_address_to_customer_address_book-id)
* [`commercelayer orders:shipping_address_clone_id ID`](#commercelayer-ordersshipping_address_clone_id-id)
* [`commercelayer orders:shipping_address_same_as_billing ID`](#commercelayer-ordersshipping_address_same_as_billing-id)
* [`commercelayer orders:start_editing ID`](#commercelayer-ordersstart_editing-id)
* [`commercelayer orders:stop_editing ID`](#commercelayer-ordersstop_editing-id)
* [`commercelayer orders:unarchive ID`](#commercelayer-ordersunarchive-id)
* [`commercelayer orders:update_taxes ID`](#commercelayer-ordersupdate_taxes-id)
* [`commercelayer orders:validate ID`](#commercelayer-ordersvalidate-id)
* [`commercelayer orders:validate_tax_exemption_code ID`](#commercelayer-ordersvalidate_tax_exemption_code-id)

### `commercelayer orders ID`

Execute an action on an order.

```sh-session
USAGE
  $ commercelayer orders ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  execute an action on an order
```

_See code: [src/commands/orders/index.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/index.ts)_

### `commercelayer orders:add_tags ID`

Comma separated list of tags to be added. Duplicates, invalid and non existing ones are discarded. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:add_tags ID -v <value> [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json           print result in JSON format
  -p, --print          print out the modified order
  -u, --unformatted    print JSON output without indentation
  -v, --value=<value>  (required) the trigger attribute value

DESCRIPTION
  Comma separated list of tags to be added. Duplicates, invalid and non existing ones are discarded. Cannot be passed by
  sales channels.
```

_See code: [src/commands/orders/add_tags.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/add_tags.ts)_

### `commercelayer orders:approve ID`

Send this attribute if you want to approve a placed order. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:approve ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to approve a placed order. Cannot be passed by sales channels.
```

_See code: [src/commands/orders/approve.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/approve.ts)_

### `commercelayer orders:approve_and_capture ID`

(deprecated since API version 2026-05) Send this attribute if you want to approve and capture a placed order. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:approve_and_capture ID [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) Send this attribute if you want to approve and capture a placed order. Cannot
  be passed by sales channels.

EXAMPLES
  $ commercelayer orders:approve_and_capture <id>

  $ commercelayer orders:approve_and_capture <id> --api-version 2017-08
```

_See code: [src/commands/orders/approve_and_capture.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/approve_and_capture.ts)_

### `commercelayer orders:archive ID`

Send this attribute if you want to archive the order.

```sh-session
USAGE
  $ commercelayer orders:archive ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to archive the order.
```

_See code: [src/commands/orders/archive.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/archive.ts)_

### `commercelayer orders:authorization_amount_cents ID`

(deprecated since API version 2026-05) Send this attribute as a value in cents if you want to overwrite the amount to be authorized.

```sh-session
USAGE
  $ commercelayer orders:authorization_amount_cents ID -v <value> [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
  -v, --value=<value>        (required) the trigger attribute value
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) Send this attribute as a value in cents if you want to overwrite the amount to
  be authorized.

EXAMPLES
  $ commercelayer orders:authorization_amount_cents <id> -v <value>

  $ commercelayer orders:authorization_amount_cents <id> -v <value> --api-version 2017-08
```

_See code: [src/commands/orders/authorization_amount_cents.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/authorization_amount_cents.ts)_

### `commercelayer orders:authorize ID`

(deprecated since API version 2026-05) Send this attribute if you want to authorize the order's payment source.

```sh-session
USAGE
  $ commercelayer orders:authorize ID [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) Send this attribute if you want to authorize the order's payment source.

EXAMPLES
  $ commercelayer orders:authorize <id>

  $ commercelayer orders:authorize <id> --api-version 2017-08
```

_See code: [src/commands/orders/authorize.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/authorize.ts)_

### `commercelayer orders:billing_address_clone_id ID`

The id of the address that you want to clone to create the order's billing address.

```sh-session
USAGE
  $ commercelayer orders:billing_address_clone_id ID -v <value> [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json           print result in JSON format
  -p, --print          print out the modified order
  -u, --unformatted    print JSON output without indentation
  -v, --value=<value>  (required) the trigger attribute value

DESCRIPTION
  The id of the address that you want to clone to create the order's billing address.
```

_See code: [src/commands/orders/billing_address_clone_id.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/billing_address_clone_id.ts)_

### `commercelayer orders:billing_address_same_as_shipping ID`

Send this attribute if you want the billing address to be cloned from the order's shipping address.

```sh-session
USAGE
  $ commercelayer orders:billing_address_same_as_shipping ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want the billing address to be cloned from the order's shipping address.
```

_See code: [src/commands/orders/billing_address_same_as_shipping.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/billing_address_same_as_shipping.ts)_

### `commercelayer orders:cancel ID`

Send this attribute if you want to cancel a placed order. The order's authorization will be automatically voided.

```sh-session
USAGE
  $ commercelayer orders:cancel ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to cancel a placed order. The order's authorization will be automatically voided.
```

_See code: [src/commands/orders/cancel.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/cancel.ts)_

### `commercelayer orders:capture ID`

(deprecated since API version 2026-05) Send this attribute if you want to capture an authorized order. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:capture ID [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) Send this attribute if you want to capture an authorized order. Cannot be
  passed by sales channels.

EXAMPLES
  $ commercelayer orders:capture <id>

  $ commercelayer orders:capture <id> --api-version 2017-08
```

_See code: [src/commands/orders/capture.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/capture.ts)_

### `commercelayer orders:commit_invoice ID`

Send this attribute if you want commit the sales tax invoice to the associated tax calculator (currently supported by Avalara).

```sh-session
USAGE
  $ commercelayer orders:commit_invoice ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want commit the sales tax invoice to the associated tax calculator (currently supported by
  Avalara).
```

_See code: [src/commands/orders/commit_invoice.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/commit_invoice.ts)_

### `commercelayer orders:create_subscriptions ID`

Send this attribute upon/after placing the order if you want to create order subscriptions from the line items that have a frequency.

```sh-session
USAGE
  $ commercelayer orders:create_subscriptions ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute upon/after placing the order if you want to create order subscriptions from the line items that
  have a frequency.
```

_See code: [src/commands/orders/create_subscriptions.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/create_subscriptions.ts)_

### `commercelayer orders:customer_payment_source_id ID`

(deprecated since API version 2026-05) The id of the customer payment source (i.e. credit card) that you want to use as the order's payment source.

```sh-session
USAGE
  $ commercelayer orders:customer_payment_source_id ID -v <value> [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
  -v, --value=<value>        (required) the trigger attribute value
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) The id of the customer payment source (i.e. credit card) that you want to use
  as the order's payment source.

EXAMPLES
  $ commercelayer orders:customer_payment_source_id <id> -v <value>

  $ commercelayer orders:customer_payment_source_id <id> -v <value> --api-version 2017-08
```

_See code: [src/commands/orders/customer_payment_source_id.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/customer_payment_source_id.ts)_

### `commercelayer orders:fix_payment_source ID`

(deprecated since API version 2026-05) Send this attribute if you want to set the payment source associated with the last succeeded authorization. At the end of the fix the order should be placed and authorized and ready to be approved. A tentative to fix the payment source is done before approval automatically. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:fix_payment_source ID [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) Send this attribute if you want to set the payment source associated with the
  last succeeded authorization. At the end of the fix the order should be placed and authorized and ready to be
  approved. A tentative to fix the payment source is done before approval automatically. Cannot be passed by sales
  channels.

EXAMPLES
  $ commercelayer orders:fix_payment_source <id>

  $ commercelayer orders:fix_payment_source <id> --api-version 2017-08
```

_See code: [src/commands/orders/fix_payment_source.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/fix_payment_source.ts)_

### `commercelayer orders:fulfill ID`

Send this attribute if you want to mark as fulfilled the order (shipments must be cancelled, shipped or delivered, alternatively order must be approved). Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:fulfill ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to mark as fulfilled the order (shipments must be cancelled, shipped or delivered,
  alternatively order must be approved). Cannot be passed by sales channels.
```

_See code: [src/commands/orders/fulfill.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/fulfill.ts)_

### `commercelayer orders:nullify_payment_source ID`

(deprecated since API version 2026-05) Send this attribute if you want to nullify the payment source for this order.

```sh-session
USAGE
  $ commercelayer orders:nullify_payment_source ID [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) Send this attribute if you want to nullify the payment source for this order.

EXAMPLES
  $ commercelayer orders:nullify_payment_source <id>

  $ commercelayer orders:nullify_payment_source <id> --api-version 2017-08
```

_See code: [src/commands/orders/nullify_payment_source.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/nullify_payment_source.ts)_

### `commercelayer orders:pending ID`

Send this attribute if you want to move a draft or placing order to pending. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:pending ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to move a draft or placing order to pending. Cannot be passed by sales channels.
```

_See code: [src/commands/orders/pending.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/pending.ts)_

### `commercelayer orders:place ID`

Send this attribute if you want to place the order.

```sh-session
USAGE
  $ commercelayer orders:place ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to place the order.
```

_See code: [src/commands/orders/place.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/place.ts)_

### `commercelayer orders:placeable ID`

Send this attribute if you want to check if the order is placeable.

```sh-session
USAGE
  $ commercelayer orders:placeable ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to check if the order is placeable.
```

_See code: [src/commands/orders/placeable.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/placeable.ts)_

### `commercelayer orders:refresh ID`

Send this attribute if you want to manually refresh the order.

```sh-session
USAGE
  $ commercelayer orders:refresh ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to manually refresh the order.
```

_See code: [src/commands/orders/refresh.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/refresh.ts)_

### `commercelayer orders:refresh_prices ID`

Send this attribute if you want to refresh the prices of the line items associated to this order. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:refresh_prices ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to refresh the prices of the line items associated to this order. Cannot be passed by
  sales channels.
```

_See code: [src/commands/orders/refresh_prices.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/refresh_prices.ts)_

### `commercelayer orders:refund ID`

(deprecated since API version 2026-05) Send this attribute if you want to refund a captured order. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:refund ID [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) Send this attribute if you want to refund a captured order. Cannot be passed by
  sales channels.

EXAMPLES
  $ commercelayer orders:refund <id>

  $ commercelayer orders:refund <id> --api-version 2017-08
```

_See code: [src/commands/orders/refund.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/refund.ts)_

### `commercelayer orders:refund_invoice ID`

Send this attribute if you want refund the sales tax invoice to the associated tax calculator (currently supported by Avalara).

```sh-session
USAGE
  $ commercelayer orders:refund_invoice ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want refund the sales tax invoice to the associated tax calculator (currently supported by
  Avalara).
```

_See code: [src/commands/orders/refund_invoice.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/refund_invoice.ts)_

### `commercelayer orders:remove_tags ID`

Comma separated list of tags to be removed. Duplicates, invalid and non existing ones are discarded. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:remove_tags ID -v <value> [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json           print result in JSON format
  -p, --print          print out the modified order
  -u, --unformatted    print JSON output without indentation
  -v, --value=<value>  (required) the trigger attribute value

DESCRIPTION
  Comma separated list of tags to be removed. Duplicates, invalid and non existing ones are discarded. Cannot be passed
  by sales channels.
```

_See code: [src/commands/orders/remove_tags.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/remove_tags.ts)_

### `commercelayer orders:reset_circuit ID`

Send this attribute if you want to reset the circuit breaker associated to this resource to 'closed' state and zero failures count. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:reset_circuit ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to reset the circuit breaker associated to this resource to 'closed' state and zero
  failures count. Cannot be passed by sales channels.
```

_See code: [src/commands/orders/reset_circuit.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/reset_circuit.ts)_

### `commercelayer orders:save_billing_address_to_customer_address_book ID`

Send this attribute if you want the order's billing address to be saved in the customer's address book as a customer address.

```sh-session
USAGE
  $ commercelayer orders:save_billing_address_to_customer_address_book ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want the order's billing address to be saved in the customer's address book as a customer
  address.
```

_See code: [src/commands/orders/save_billing_address_to_customer_address_book.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/save_billing_address_to_customer_address_book.ts)_

### `commercelayer orders:save_payment_source_to_customer_wallet ID`

(deprecated since API version 2026-05) Send this attribute if you want the order's payment source to be saved in the customer's wallet as a customer payment source.

```sh-session
USAGE
  $ commercelayer orders:save_payment_source_to_customer_wallet ID [--api-version <value>] [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json                 print result in JSON format
  -p, --print                print out the modified order
  -u, --unformatted          print JSON output without indentation
      --api-version=<value>  [env: CL_CLI_API_VERSION] the Core API version of the request: this trigger is only in
                             2017-08

DESCRIPTION
  (deprecated since API version 2026-05) Send this attribute if you want the order's payment source to be saved in the
  customer's wallet as a customer payment source.

EXAMPLES
  $ commercelayer orders:save_payment_source_to_customer_wallet <id>

  $ commercelayer orders:save_payment_source_to_customer_wallet <id> --api-version 2017-08
```

_See code: [src/commands/orders/save_payment_source_to_customer_wallet.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/save_payment_source_to_customer_wallet.ts)_

### `commercelayer orders:save_shipping_address_to_customer_address_book ID`

Send this attribute if you want the order's shipping address to be saved in the customer's address book as a customer address.

```sh-session
USAGE
  $ commercelayer orders:save_shipping_address_to_customer_address_book ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want the order's shipping address to be saved in the customer's address book as a customer
  address.
```

_See code: [src/commands/orders/save_shipping_address_to_customer_address_book.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/save_shipping_address_to_customer_address_book.ts)_

### `commercelayer orders:shipping_address_clone_id ID`

The id of the address that you want to clone to create the order's shipping address.

```sh-session
USAGE
  $ commercelayer orders:shipping_address_clone_id ID -v <value> [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json           print result in JSON format
  -p, --print          print out the modified order
  -u, --unformatted    print JSON output without indentation
  -v, --value=<value>  (required) the trigger attribute value

DESCRIPTION
  The id of the address that you want to clone to create the order's shipping address.
```

_See code: [src/commands/orders/shipping_address_clone_id.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/shipping_address_clone_id.ts)_

### `commercelayer orders:shipping_address_same_as_billing ID`

Send this attribute if you want the shipping address to be cloned from the order's billing address.

```sh-session
USAGE
  $ commercelayer orders:shipping_address_same_as_billing ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want the shipping address to be cloned from the order's billing address.
```

_See code: [src/commands/orders/shipping_address_same_as_billing.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/shipping_address_same_as_billing.ts)_

### `commercelayer orders:start_editing ID`

Send this attribute if you want to edit the order after it is placed. Remember you cannot exceed the original total amount. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:start_editing ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to edit the order after it is placed. Remember you cannot exceed the original total
  amount. Cannot be passed by sales channels.
```

_See code: [src/commands/orders/start_editing.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/start_editing.ts)_

### `commercelayer orders:stop_editing ID`

Send this attribute to stop the editing for the order and return back to placed status. Cannot be passed by sales channels.

```sh-session
USAGE
  $ commercelayer orders:stop_editing ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute to stop the editing for the order and return back to placed status. Cannot be passed by sales
  channels.
```

_See code: [src/commands/orders/stop_editing.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/stop_editing.ts)_

### `commercelayer orders:unarchive ID`

Send this attribute if you want to unarchive the order.

```sh-session
USAGE
  $ commercelayer orders:unarchive ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to unarchive the order.
```

_See code: [src/commands/orders/unarchive.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/unarchive.ts)_

### `commercelayer orders:update_taxes ID`

Send this attribute if you want to force tax calculation for this order (a tax calculator must be associated to the order's market).

```sh-session
USAGE
  $ commercelayer orders:update_taxes ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to force tax calculation for this order (a tax calculator must be associated to the
  order's market).
```

_See code: [src/commands/orders/update_taxes.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/update_taxes.ts)_

### `commercelayer orders:validate ID`

Send this attribute if you want to trigger the external validation for the order.

```sh-session
USAGE
  $ commercelayer orders:validate ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to trigger the external validation for the order.
```

_See code: [src/commands/orders/validate.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/validate.ts)_

### `commercelayer orders:validate_tax_exemption_code ID`

Send this attribute if you want to check the customer tax exemption code against the order's tax calculator, before taxes are calculated. Returns an error if the code is not valid for the tax calculator or the order's country (currently checked for Avalara and Vertex accounts passing the tax exemption code only).

```sh-session
USAGE
  $ commercelayer orders:validate_tax_exemption_code ID [-u [-j -p]]

ARGUMENTS
  ID  the unique id of the order

FLAGS
  -j, --json         print result in JSON format
  -p, --print        print out the modified order
  -u, --unformatted  print JSON output without indentation

DESCRIPTION
  Send this attribute if you want to check the customer tax exemption code against the order's tax calculator, before
  taxes are calculated. Returns an error if the code is not valid for the tax calculator or the order's country
  (currently checked for Avalara and Vertex accounts passing the tax exemption code only).
```

_See code: [src/commands/orders/validate_tax_exemption_code.ts](https://github.com/commercelayer/commercelayer-cli/blob/main/plugins/orders/src/commands/orders/validate_tax_exemption_code.ts)_
<!-- commandsstop -->
