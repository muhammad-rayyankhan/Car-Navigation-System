/**
 * ===== BINARY SEARCH TREE MODULE =====
 * Converted from C++ BST algorithm.
 * Used to search for location points in the navigation system.
 */

export interface BSTNode {
  left: BSTNode | null;
  data: number;
  right: BSTNode | null;
  parent: BSTNode | null;
}

function createNode(
  value: number,
  parent: BSTNode | null = null,
  left: BSTNode | null = null,
  right: BSTNode | null = null
): BSTNode {
  return { data: value, left, right, parent };
}

export interface BSTResult {
  found: boolean;
  logs: string[];
}

export class BinarySearchTree {
  head: BSTNode | null = null;

  /** Add a value to the BST */
  add(data: number): string[] {
    const logs: string[] = [];
    if (this.head !== null) {
      let currentPosition: BSTNode = this.head;
      let newNode: BSTNode;
      while (true) {
        if (data < currentPosition.data) {
          if (currentPosition.left !== null) {
            currentPosition = currentPosition.left;
          } else {
            newNode = createNode(data, currentPosition);
            currentPosition.left = newNode;
            break;
          }
        } else {
          if (currentPosition.right !== null) {
            currentPosition = currentPosition.right;
          } else {
            newNode = createNode(data, currentPosition);
            currentPosition.right = newNode;
            break;
          }
        }
      }
      logs.push(`[BST] ${data} added as child of ${currentPosition.data}`);
    } else {
      this.head = createNode(data);
      logs.push(`[BST] ${data} is now the Root node.`);
    }
    return logs;
  }

  /** Search for a value in the BST */
  search(data: number): BSTResult {
    const logs: string[] = [];
    logs.push(`[BST] Searching for ${data} in BST...`);

    if (!this.head) {
      logs.push(`[BST] Tree is empty.`);
      return { found: false, logs };
    }

    let currentPosition: BSTNode | null = this.head;
    while (currentPosition !== null) {
      logs.push(`[BST]   -> Comparing ${data} with node ${currentPosition.data}`);
      if (data < currentPosition.data) {
        logs.push(`[BST]     ${data} < ${currentPosition.data}, going LEFT`);
        currentPosition = currentPosition.left;
      } else if (data > currentPosition.data) {
        logs.push(`[BST]     ${data} > ${currentPosition.data}, going RIGHT`);
        currentPosition = currentPosition.right;
      } else {
        // Found
        if (currentPosition.parent) {
          logs.push(`[BST]  FOUND ${data} in tree (Parent: ${currentPosition.parent.data})`);
        } else {
          logs.push(`[BST]  FOUND ${data} in tree (This is the Root)`);
        }
        return { found: true, logs };
      }
    }

    logs.push(`[BST]  ${data} NOT FOUND in tree.`);
    return { found: false, logs };
  }

  /** Delete a value from the BST */
  delete(data: number): string[] {
    const logs: string[] = [];
    const node = this._findNode(data);
    if (!node) {
      logs.push(`[BST] Value ${data} not found in tree.`);
      return logs;
    }

    const noLeft = node.left === null;
    const noRight = node.right === null;

    if (noLeft && noRight) {
      // Leaf node
      if (node.parent === null) {
        this.head = null;
      } else if (node.parent.left === node) {
        node.parent.left = null;
      } else {
        node.parent.right = null;
      }
    } else if (noLeft || noRight) {
      // One child
      const child = noLeft ? node.right! : node.left!;
      child.parent = node.parent;
      if (node.parent === null) {
        this.head = child;
      } else if (node.parent.left === node) {
        node.parent.left = child;
      } else {
        node.parent.right = child;
      }
    } else {
      // Two children — find in-order predecessor
      let predecessor = node.left!;
      while (predecessor.right !== null) {
        predecessor = predecessor.right;
      }
      node.data = predecessor.data;
      const predChild = predecessor.left;

      if (predecessor.parent!.right === predecessor) {
        predecessor.parent!.right = predChild;
      } else {
        predecessor.parent!.left = predChild;
      }
      if (predChild !== null) {
        predChild.parent = predecessor.parent;
      }
    }

    logs.push(`[BST] Value ${data} has been deleted.`);
    return logs;
  }

  /** In-order traversal */
  inOrder(): { values: number[]; logs: string[] } {
    const logs: string[] = [];
    const values: number[] = [];

    if (!this.head) {
      logs.push(`[BST] Tree is empty.`);
      return { values, logs };
    }

    const stack: BSTNode[] = [];
    let current: BSTNode | null = this.head;
    while (current !== null || stack.length > 0) {
      while (current !== null) {
        stack.push(current);
        current = current.left;
      }
      current = stack.pop()!;
      values.push(current.data);
      current = current.right;
    }

    logs.push(`[BST] In-Order Traversal: [ ${values.join("  ")} ]`);
    return { values, logs };
  }

  private _findNode(data: number): BSTNode | null {
    if (!this.head) return null;
    let currentPosition: BSTNode | null = this.head;
    while (currentPosition !== null) {
      if (data < currentPosition.data) {
        currentPosition = currentPosition.left;
      } else if (data > currentPosition.data) {
        currentPosition = currentPosition.right;
      } else {
        return currentPosition;
      }
    }
    return null;
  }
}

/**
 * Build a BST from location names by using their char codes.
 * Maps location name (e.g. "A") to its char code for BST storage.
 */
export function buildLocationBST(locationNames: string[]): BinarySearchTree {
  const bst = new BinarySearchTree();
  for (const name of locationNames) {
    bst.add(name.charCodeAt(0));
  }
  return bst;
}

/** Convert a char code back to location name */
export function charCodeToName(code: number): string {
  return String.fromCharCode(code);
}
